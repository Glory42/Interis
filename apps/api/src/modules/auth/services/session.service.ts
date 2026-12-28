import { isSuspensionInEffect } from "../../../commons/auth/suspension.helper";
import { randomUUID } from "node:crypto";
import { env } from "../../../infrastructure/config/env";
import {
  AuthSessionsRepository,
  type AuthSessionRow,
} from "../repositories/auth-sessions.repository";
import { TokenService } from "./token.service";
import type {
  AccessTokenSession,
  CookieRefreshResult,
  IssuedSession,
  SessionDeviceInfo,
} from "../types/auth.types";

const isActive = (session: Pick<AuthSessionRow, "revokedAt" | "expiresAt">): boolean => {
  return !session.revokedAt && session.expiresAt.getTime() > Date.now();
};

// Revoked sessions are kept this long so a replayed refresh token is still
// recognised as theft (see rotateRefreshToken), then pruned.
const DEAD_SESSION_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;

// When the access token expires, a page load fires several authenticated
// requests in parallel — all carrying the same refresh cookie. One request
// rotates the token; the rest present the just-superseded one. Treat that as
// benign concurrent use for a short window instead of token theft, otherwise
// the browser's own parallel requests revoke the session (the logout bug).
export const REFRESH_REUSE_GRACE_MS = 30 * 1000;

const issueAccessSession = async (
  sessionId: string,
  userId: string,
): Promise<AccessTokenSession> => {
  const accessToken = await TokenService.signAccessToken({ userId, sessionId });

  return {
    sessionId,
    userId,
    accessToken,
    accessTokenExpiresAt: new Date(Date.now() + env.JWT_ACCESS_TTL_SECONDS * 1000),
  };
};

const issueForSession = async (
  sessionId: string,
  userId: string,
  refreshToken: string,
  refreshTokenExpiresAt: Date,
): Promise<IssuedSession> => {
  const access = await issueAccessSession(sessionId, userId);

  return {
    ...access,
    refreshToken,
    refreshTokenExpiresAt,
  };
};

const rotateCurrentSession = async (
  session: AuthSessionRow,
  presentedHash: string,
): Promise<IssuedSession | null> => {
  const newRefreshToken = TokenService.generateOpaqueToken();
  const newExpiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_SECONDS * 1000);

  const didRotate = await AuthSessionsRepository.rotateRefreshTokenIfCurrent(
    session.id,
    presentedHash,
    TokenService.hashOpaqueToken(newRefreshToken),
    newExpiresAt,
  );
  if (!didRotate) {
    return null;
  }

  return issueForSession(session.id, session.userId, newRefreshToken, newExpiresAt);
};

export class SessionService {
  static async createSession(
    userId: string,
    deviceInfo: SessionDeviceInfo = {},
  ): Promise<IssuedSession> {
    const sessionId = randomUUID();
    const refreshToken = TokenService.generateOpaqueToken();
    const refreshTokenExpiresAt = new Date(
      Date.now() + env.REFRESH_TOKEN_TTL_SECONDS * 1000,
    );

    await AuthSessionsRepository.insert({
      id: sessionId,
      userId,
      refreshTokenHash: TokenService.hashOpaqueToken(refreshToken),
      userAgent: deviceInfo.userAgent ?? null,
      ipAddress: deviceInfo.ipAddress ?? null,
      expiresAt: refreshTokenExpiresAt,
    });

    // Sessions were never deleted, only marked revoked; prune on login (rare, cheap)
    // so the table doesn't grow forever. Best-effort - never blocks the login.
    void AuthSessionsRepository.deleteExpiredOrRevokedBefore(
      new Date(Date.now() - DEAD_SESSION_RETENTION_MS),
    ).catch(() => undefined);

    return issueForSession(sessionId, userId, refreshToken, refreshTokenExpiresAt);
  }

  // Active session joined with its user and profile flags, or null if the
  // session is missing, revoked, expired, or belongs to a different user.
  static async findActiveSessionContext(sessionId: string, userId: string) {
    const context = await AuthSessionsRepository.findSessionContext(sessionId);
    if (!context || context.sessionUserId !== userId || !isActive(context)) {
      return null;
    }

    return {
      user: context.user,
      profileFlags:
        context.isAdmin === null || context.isSuspended === null
          ? null
          : {
              isAdmin: context.isAdmin,
              isSuspended: isSuspensionInEffect({
                isSuspended: context.isSuspended,
                suspendedUntil: context.suspendedUntil,
              }),
            },
    };
  }

  // Validates that an access token's referenced session is still live —
  // called on every requireAuth hit so logout/revocation takes effect
  // immediately instead of waiting out the access token's TTL.
  static async isSessionActive(sessionId: string): Promise<boolean> {
    const session = await AuthSessionsRepository.findById(sessionId);
    return session !== null && isActive(session);
  }

  // Strict rotate-on-use (native Bearer transport): a valid refresh token
  // issues a new access+refresh pair and the old refresh hash is kept one
  // generation back (see `previousRefreshTokenHash`) so replaying it is
  // detectable. Native clients single-flight their refresh, so any replay is
  // treated as theft and kills the session.
  static async rotateRefreshToken(refreshToken: string): Promise<IssuedSession | null> {
    const hash = TokenService.hashOpaqueToken(refreshToken);
    const session = await AuthSessionsRepository.findByRefreshTokenHash(hash);

    if (session) {
      if (!isActive(session)) {
        return null;
      }

      const issued = await rotateCurrentSession(session, hash);
      if (issued) {
        return issued;
      }
      // Lost a concurrent rotation — fall through so the previous-token
      // reuse check below runs against the hash that just became previous.
    }

    // Not the current refresh token for any session — check whether it's a
    // stale, already-rotated one being replayed. If so, treat the session
    // as compromised and kill it outright.
    const replayedSession = await AuthSessionsRepository.findByPreviousRefreshTokenHash(
      hash,
    );
    if (replayedSession && isActive(replayedSession)) {
      await AuthSessionsRepository.revoke(replayedSession.id);
    }

    return null;
  }

  // Cookie transport refresh: same rotation core, but tolerates the
  // just-superseded refresh token for a short grace window because browsers
  // fan out parallel requests with the same cookie when the access token
  // expires. The grace path only mints an access token; the request that won
  // the rotation already responded with the new refresh cookie.
  static async refreshCookieSession(refreshToken: string): Promise<CookieRefreshResult | null> {
    const hash = TokenService.hashOpaqueToken(refreshToken);
    const session = await AuthSessionsRepository.findByRefreshTokenHash(hash);

    if (session) {
      if (!isActive(session)) {
        return null;
      }

      const issued = await rotateCurrentSession(session, hash);
      if (issued) {
        return { rotated: true, session: issued };
      }
    }

    const previousSession = await AuthSessionsRepository.findByPreviousRefreshTokenHash(hash);
    if (!previousSession || !isActive(previousSession)) {
      return null;
    }

    if (Date.now() - previousSession.updatedAt.getTime() <= REFRESH_REUSE_GRACE_MS) {
      return {
        rotated: false,
        session: await issueAccessSession(previousSession.id, previousSession.userId),
      };
    }

    await AuthSessionsRepository.revoke(previousSession.id);
    return null;
  }

  static async revokeSessionByRefreshToken(refreshToken: string): Promise<void> {
    const hash = TokenService.hashOpaqueToken(refreshToken);
    const session = await AuthSessionsRepository.findByRefreshTokenHash(hash);
    if (session) {
      await AuthSessionsRepository.revoke(session.id);
    }
  }

  static async revokeSession(sessionId: string): Promise<void> {
    await AuthSessionsRepository.revoke(sessionId);
  }

  static async revokeAllSessionsForUser(
    userId: string,
    exceptSessionId?: string,
  ): Promise<void> {
    await AuthSessionsRepository.revokeAllForUser(userId, exceptSessionId);
  }

  static async listSessionsForUser(userId: string): Promise<AuthSessionRow[]> {
    return AuthSessionsRepository.listActiveForUser(userId);
  }
}
