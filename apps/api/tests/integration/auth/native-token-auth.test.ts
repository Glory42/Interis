import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { SignJWT } from "jose";
import { db } from "../../../src/infrastructure/database/db";
import { env } from "../../../src/infrastructure/config/env";
import { profiles } from "../../../src/modules/users/users.entity";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import { cookieHeaderFromJar, createCookieJar } from "../../support/app/cookie-jar";
import { buildAuthCredentials } from "../../support/factories/auth.factory";
import { seedTestFilm } from "../../support/factories/media.factory";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";

const EXPO_UA = "Exponent/2.9.0 CFNetwork/1494.0.7 Darwin/23.4.0";

type TokenBody = {
  user: { id: string; username: string; email: string };
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
};

type SessionItem = { id: string; deviceLabel: string; isCurrent: boolean };

type ErrorBody = { error: { message: string; code: string } };

describe("native Bearer token auth transport", () => {
  let testServer: RunningTestServer | null = null;

  const baseUrl = (): string => {
    if (!testServer) throw new Error("Test server is not running");
    return testServer.baseUrl;
  };

  beforeAll(async () => {
    testServer = await startTestServer();
  });

  afterAll(async () => {
    if (!testServer) return;
    await testServer.close();
    testServer = null;
  });

  const postJson = (
    path: string,
    body: unknown,
    headers: Record<string, string> = {},
  ) =>
    apiRequest(baseUrl(), path, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    });

  const bearer = (token: string) => ({ authorization: `Bearer ${token}` });

  const tokenSignUp = async (credentials: ReturnType<typeof buildAuthCredentials>) => {
    const response = await postJson("/api/auth/token/sign-up/email", credentials, {
      "user-agent": EXPO_UA,
    });
    expect(response.status).toBe(201);
    return { response, body: (await response.json()) as TokenBody };
  };

  it("issues token pairs without cookies and authenticates Bearer reads and mutations", async () => {
    const credentials = buildAuthCredentials("natok");
    const { response, body } = await tokenSignUp(credentials);

    expect(response.headers.getSetCookie?.() ?? []).toHaveLength(0);
    expect(body.user.email).toBe(credentials.email);
    expect(body.accessToken).toBeTruthy();
    expect(body.refreshToken).toBeTruthy();
    expect(Date.parse(body.accessTokenExpiresAt)).toBeGreaterThan(Date.now());
    expect(Date.parse(body.refreshTokenExpiresAt)).toBeGreaterThan(Date.now());

    const me = await apiRequest(baseUrl(), "/api/users/me", { headers: bearer(body.accessToken) });
    expect(me.status).toBe(200);
    expect(((await me.json()) as { username: string }).username).toBe(credentials.username);

    const newUsername = `nat_${Date.now().toString(36)}`.slice(0, 20);
    // No Origin header at all — native mutations are authenticated by the Bearer header.
    const update = await postJson(
      "/api/auth/update-user",
      { username: newUsername },
      bearer(body.accessToken),
    );
    expect(update.status).toBe(200);
    expect(((await update.json()) as { user: { username: string } }).user.username).toBe(newUsername);

    const sessions = await apiRequest(baseUrl(), "/api/auth/sessions", {
      headers: bearer(body.accessToken),
    });
    expect(sessions.status).toBe(200);
    const sessionList = (await sessions.json()) as { sessions: SessionItem[] };
    expect(sessionList.sessions).toHaveLength(1);
    expect(sessionList.sessions[0]).toMatchObject({
      deviceLabel: "Expo Go on iOS",
      isCurrent: true,
    });

    const signIn = await postJson(
      "/api/auth/token/sign-in/email",
      { email: credentials.email, password: credentials.password },
      { "user-agent": EXPO_UA },
    );
    expect(signIn.status).toBe(200);
    expect(signIn.headers.getSetCookie?.() ?? []).toHaveLength(0);
    const signedIn = (await signIn.json()) as TokenBody;
    expect(signedIn.accessToken).not.toBe(body.accessToken);
    expect(signedIn.user.id).toBe(body.user.id);

    const wrongPassword = await postJson("/api/auth/token/sign-in/email", {
      email: credentials.email,
      password: "wrong-password",
    });
    expect(wrongPassword.status).toBe(401);

    const untrustedOrigin = await postJson(
      "/api/auth/update-user",
      { username: "should_not_apply" },
      { ...bearer(body.accessToken), origin: "https://evil.example.com" },
    );
    expect(untrustedOrigin.status).toBe(403);
    expect(((await untrustedOrigin.json()) as ErrorBody).error.code).toBe("CORS_NOT_ALLOWED");
  });

  it("rotates refresh tokens, kills replays, and rejects suspended accounts", async () => {
    const credentials = buildAuthCredentials("naref");
    const { body: initial } = await tokenSignUp(credentials);

    const refreshedResponse = await postJson("/api/auth/token/refresh", {
      refreshToken: initial.refreshToken,
    });
    expect(refreshedResponse.status).toBe(200);
    const refreshed = (await refreshedResponse.json()) as TokenBody;
    expect(refreshed.refreshToken).not.toBe(initial.refreshToken);
    expect(refreshed.accessTokenExpiresAt).toBeTruthy();
    expect(refreshed.user.id).toBe(initial.user.id);

    const refreshedMe = await apiRequest(baseUrl(), "/api/users/me", {
      headers: bearer(refreshed.accessToken),
    });
    expect(refreshedMe.status).toBe(200);

    // Replaying the original refresh token revokes the whole session.
    const replayResponse = await postJson("/api/auth/token/refresh", {
      refreshToken: initial.refreshToken,
    });
    expect(replayResponse.status).toBe(401);
    expect(
      (
        await apiRequest(baseUrl(), "/api/users/me", {
          headers: bearer(refreshed.accessToken),
        })
      ).status,
    ).toBe(401);
    expect(
      (
        await postJson("/api/auth/token/refresh", {
          refreshToken: refreshed.refreshToken,
        })
      ).status,
    ).toBe(401);

    expect((await postJson("/api/auth/token/refresh", {})).status).toBe(400);
    expect(
      (await postJson("/api/auth/token/refresh", { refreshToken: "unknown-token" })).status,
    ).toBe(401);

    const suspendedCredentials = buildAuthCredentials("nasus");
    const { body: suspended } = await tokenSignUp(suspendedCredentials);
    await db
      .update(profiles)
      .set({ isSuspended: true })
      .where(eq(profiles.userId, suspended.user.id));

    const suspendedRefresh = await postJson("/api/auth/token/refresh", {
      refreshToken: suspended.refreshToken,
    });
    expect(suspendedRefresh.status).toBe(403);
    expect(((await suspendedRefresh.json()) as ErrorBody).error).toEqual({
      message: "Account suspended",
      code: "FORBIDDEN",
    });
  });

  it("shares sessions and revocation across web cookies and native tokens", async () => {
    const owner = await signUpTestUser(baseUrl(), "nacross");
    const mobileSignIn = await postJson(
      "/api/auth/token/sign-in/email",
      { email: owner.email, password: owner.password },
      { "user-agent": EXPO_UA },
    );
    expect(mobileSignIn.status).toBe(200);
    const mobile = (await mobileSignIn.json()) as TokenBody;

    const listed = await apiRequest(baseUrl(), "/api/auth/sessions", {
      headers: bearer(mobile.accessToken),
    });
    expect(listed.status).toBe(200);
    const { sessions } = (await listed.json()) as { sessions: SessionItem[] };
    expect(sessions).toHaveLength(2);
    const mobileSession = sessions.find((session) => session.deviceLabel === "Expo Go on iOS");
    const webSession = sessions.find((session) => session.deviceLabel !== "Expo Go on iOS");
    if (!mobileSession || !webSession) throw new Error("Expected both web and mobile sessions");

    // Web revokes the mobile session; mobile's access and refresh tokens stop working.
    const webRevokeMobile = await apiRequest(
      baseUrl(),
      `/api/auth/sessions/${mobileSession.id}`,
      { method: "DELETE" },
      owner.jar,
    );
    expect(webRevokeMobile.status).toBe(200);
    expect(
      (await apiRequest(baseUrl(), "/api/users/me", { headers: bearer(mobile.accessToken) })).status,
    ).toBe(401);
    expect(
      (
        await postJson("/api/auth/token/refresh", {
          refreshToken: mobile.refreshToken,
        })
      ).status,
    ).toBe(401);
    expect((await apiRequest(baseUrl(), "/api/users/me", {}, owner.jar)).status).toBe(200);

    // Mobile revokes the web session via its own valid Bearer token.
    const secondMobile = await postJson(
      "/api/auth/token/sign-in/email",
      { email: owner.email, password: owner.password },
      { "user-agent": EXPO_UA },
    );
    expect(secondMobile.status).toBe(200);
    const secondMobileBody = (await secondMobile.json()) as TokenBody;
    const revokeWeb = await apiRequest(
      baseUrl(),
      `/api/auth/sessions/${webSession.id}`,
      { method: "DELETE", headers: bearer(secondMobileBody.accessToken) },
    );
    expect(revokeWeb.status).toBe(200);
    expect((await apiRequest(baseUrl(), "/api/users/me", {}, owner.jar)).status).toBe(401);
    expect(
      (
        await apiRequest(baseUrl(), "/api/users/me", {
          headers: bearer(secondMobileBody.accessToken),
        })
      ).status,
    ).toBe(200);

    const signOut = await postJson("/api/auth/token/sign-out", {
      refreshToken: secondMobileBody.refreshToken,
    });
    expect(signOut.status).toBe(200);
    expect(
      (
        await apiRequest(baseUrl(), "/api/users/me", {
          headers: bearer(secondMobileBody.accessToken),
        })
      ).status,
    ).toBe(401);
    expect(
      (
        await postJson("/api/auth/token/sign-out", {
          refreshToken: "unknown-token",
        })
      ).status,
    ).toBe(200);
  });

  it("resolves the viewer for Bearer-authenticated public reads", async () => {
    const owner = await signUpTestUser(baseUrl(), "nawatch");
    const movie = await seedTestFilm("Native Viewer Movie");
    const logResponse = await apiRequest(
      baseUrl(),
      "/api/diary",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tmdbId: movie.tmdbId, watchedDate: "2026-01-01", rating: 9 }),
      },
      owner.jar,
    );
    expect(logResponse.status).toBe(201);

    const signIn = await postJson("/api/auth/token/sign-in/email", {
      email: owner.email,
      password: owner.password,
    });
    const mobile = (await signIn.json()) as TokenBody;

    const detail = await apiRequest(
      baseUrl(),
      `/api/movies/${movie.tmdbId}/detail`,
      { headers: bearer(mobile.accessToken) },
    );
    expect(detail.status).toBe(200);
    expect(detail.headers.get("cache-control")).toBe("private, no-store");
    const body = (await detail.json()) as { userRating: { rating: number } | null };
    expect(body.userRating?.rating).toBe(9);
  });

  it("does not fall back to cookie refresh for a Bearer request", async () => {
    const credentials = buildAuthCredentials("naexp");
    const jar = createCookieJar();
    const signUp = await apiRequest(
      baseUrl(),
      "/api/auth/sign-up/email",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(credentials),
      },
      jar,
    );
    expect(signUp.status).toBe(201);
    const { user } = (await signUp.json()) as { user: { id: string } };

    const secretKey = new TextEncoder().encode(env.JWT_ACCESS_SECRET);
    const expiredToken = await new SignJWT({ sid: "expired" })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(user.id)
      .setIssuedAt(Math.floor(Date.now() / 1000) - 3600)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 1800)
      .sign(secretKey);

    const response = await apiRequest(baseUrl(), "/api/users/me", {
      headers: {
        authorization: `Bearer ${expiredToken}`,
        cookie: cookieHeaderFromJar(jar),
      },
    });
    expect(response.status).toBe(401);
  });
});
