import type { Request, Response, NextFunction } from "express";
import { eq } from "drizzle-orm";
import {
  getAccessTokenFromHeaders,
  getRefreshTokenFromHeaders,
  resolveSessionFromAccessToken,
} from "../auth/session-resolver.helper";
import { getBearerTokenFromHeaders } from "../auth/authorization.helper";
import { SessionService } from "../../modules/auth/services/session.service";
import { AuthUsersRepository } from "../../modules/auth/repositories/auth-users.repository";
import { toAuthUser } from "../../modules/auth/helpers/auth-user-mapper.helper";
import { setAccessCookie, setAuthCookies } from "../../modules/auth/helpers/auth-cookies.helper";
import { sendUnauthorized, sendForbidden } from "../http/validation-response.helper";
import { db } from "../../infrastructure/database/db";
import { profiles } from "../../modules/users/users.entity";
import { isSuspensionInEffect } from "../auth/suspension.helper";

// One lookup covers both the suspension gate and requireAdmin's later check
// (cached on req.session.isAdmin) so admin routes don't pay for a second
// profiles round-trip.
const resolveProfileFlags = async (
  userId: string,
): Promise<{ isAdmin: boolean; isSuspended: boolean } | null> => {
  const [profile] = await db
    .select({ isAdmin: profiles.isAdmin, isSuspended: profiles.isSuspended, suspendedUntil: profiles.suspendedUntil })
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);

  return profile ? { isAdmin: profile.isAdmin, isSuspended: isSuspensionInEffect(profile) } : null;
};

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const accessToken = getAccessTokenFromHeaders(req.headers);
  const resolved = await resolveSessionFromAccessToken(accessToken);

  if (resolved) {
    const profile = resolved.profileFlags;
    if (profile?.isSuspended) {
      sendForbidden(res, "Account suspended");
      return;
    }

    req.user = resolved.user;
    req.session = {
      id: resolved.sessionId,
      userId: resolved.user.id,
      isAdmin: profile?.isAdmin ?? false,
    };
    next();
    return;
  }

  // Access token missing/expired/revoked — native Bearer requests get 401
  // so the client can refresh explicitly; only cookie requests try the
  // transparent cookie refresh.
  if (getBearerTokenFromHeaders(req.headers) !== null) {
    sendUnauthorized(res);
    return;
  }

  // Web cookie refresh: rotate so an active user isn't logged out just
  // because the 15-minute access token lapsed while the tab was idle.
  const refreshToken = getRefreshTokenFromHeaders(req.headers);
  if (!refreshToken) {
    sendUnauthorized(res);
    return;
  }

  const refreshResult = await SessionService.refreshCookieSession(refreshToken);
  if (!refreshResult) {
    sendUnauthorized(res);
    return;
  }

  const userRow = await AuthUsersRepository.findById(refreshResult.session.userId);
  if (!userRow) {
    sendUnauthorized(res);
    return;
  }

  const profile = await resolveProfileFlags(refreshResult.session.userId);
  if (profile?.isSuspended) {
    sendForbidden(res, "Account suspended");
    return;
  }

  // A concurrent request already rotated the refresh token and sent the new
  // refresh cookie; only update the access cookie in the grace path so we
  // don't overwrite the winner's refresh cookie.
  if (refreshResult.rotated) {
    setAuthCookies(res, refreshResult.session);
  } else {
    setAccessCookie(res, refreshResult.session);
  }
  req.user = toAuthUser(userRow);
  req.session = {
    id: refreshResult.session.sessionId,
    userId: refreshResult.session.userId,
    isAdmin: profile?.isAdmin ?? false,
  };
  next();
};
