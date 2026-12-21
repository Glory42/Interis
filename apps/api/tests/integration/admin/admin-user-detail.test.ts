import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import type { CookieJar } from "../../support/app/cookie-jar";
import { promoteToAdmin } from "../../support/factories/admin.factory";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";

type ListedUser = { username: string };
type UserDetail = {
  user: {
    username: string;
    email: string;
    isAdmin: boolean;
    isSuspended: boolean;
    secretThemeUnlocked: boolean;
  };
  counts: Record<string, number>;
  sessions: Record<string, unknown>[];
};

describe("admin user detail", () => {
  let testServer: RunningTestServer | null = null;

  const getServer = (): RunningTestServer => {
    if (!testServer) throw new Error("Test server is not running");
    return testServer;
  };

  beforeAll(async () => {
    testServer = await startTestServer();
  });

  afterAll(async () => {
    if (!testServer) return;
    await testServer.close();
    testServer = null;
  });

  const makeAdmin = async (prefix: string) => {
    const admin = await signUpTestUser(getServer().baseUrl, prefix);
    await promoteToAdmin(admin.username);
    return admin;
  };

  const get = (path: string, jar: CookieJar) => apiRequest(getServer().baseUrl, path, {}, jar);
  const post = (path: string, body: unknown, jar: CookieJar) =>
    apiRequest(
      getServer().baseUrl,
      path,
      { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) },
      jar,
    );

  const search = async (query: string, jar: CookieJar) => {
    const response = await get(`/api/admin/users?query=${encodeURIComponent(query)}`, jar);
    expect(response.status).toBe(200);
    return ((await response.json()) as ListedUser[]).map((row) => row.username);
  };

  it("finds users by email as well as username", async () => {
    const admin = await makeAdmin("audsearch");
    const target = await signUpTestUser(getServer().baseUrl, "audsearcht");

    expect(await search(target.email, admin.jar)).toContain(target.username);
  });

  it("treats % and _ in a search as literal characters", async () => {
    const admin = await makeAdmin("audwild");
    const target = await signUpTestUser(getServer().baseUrl, "audwildt");

    // As wildcards these would match the "audwil" prefix; as literal text they match nothing.
    const prefix = target.username.slice(0, 6);
    expect(await search(`${prefix.slice(0, 3)}%${prefix.slice(4)}`, admin.jar)).not.toContain(target.username);
    expect(await search(`${prefix.slice(0, 5)}_`, admin.jar)).not.toContain(target.username);
  });

  it("shows a user's account, activity counts and active sessions", async () => {
    const admin = await makeAdmin("auddetail");
    const target = await signUpTestUser(getServer().baseUrl, "auddetailt");

    const response = await get(`/api/admin/users/${target.username}`, admin.jar);
    expect(response.status).toBe(200);
    const detail = (await response.json()) as UserDetail;

    expect(detail.user).toMatchObject({
      username: target.username,
      email: target.email,
      isAdmin: false,
      isSuspended: false,
      secretThemeUnlocked: false,
    });
    expect(detail.counts).toMatchObject({
      movieEntryCount: 0,
      serialEntryCount: 0,
      reviewCount: 0,
      listCount: 0,
      followerCount: 0,
      followingCount: 0,
      reportsFiled: 0,
      reportsAgainst: 0,
    });
    expect(detail.sessions.length).toBeGreaterThanOrEqual(1);
    expect(detail.sessions[0]).toHaveProperty("createdAt");
    expect(detail.sessions[0]).not.toHaveProperty("refreshTokenHash");
    expect(detail.sessions[0]).not.toHaveProperty("previousRefreshTokenHash");
  });

  it("404s for an unknown user and 403s for members", async () => {
    const admin = await makeAdmin("aud404");
    const member = await signUpTestUser(getServer().baseUrl, "aud403");

    expect((await get("/api/admin/users/no-such-user-xyz", admin.jar)).status).toBe(404);
    expect((await get(`/api/admin/users/${admin.username}`, member.jar)).status).toBe(403);
  });

  it("revokes every session after the admin re-enters their password, and logs it", async () => {
    const admin = await makeAdmin("audrevoke");
    const target = await signUpTestUser(getServer().baseUrl, "audrevoket");
    const path = `/api/admin/users/${target.username}/revoke-sessions`;

    expect((await post(path, {}, admin.jar)).status).toBe(401);
    expect((await get("/api/users/me", target.jar)).status).toBe(200);

    expect((await post(path, { adminPassword: admin.password }, admin.jar)).status).toBe(200);
    expect((await get("/api/users/me", target.jar)).status).toBe(401);

    const detail = (await (await get(`/api/admin/users/${target.username}`, admin.jar)).json()) as UserDetail;
    expect(detail.sessions).toHaveLength(0);

    const audit = (await (await get(`/api/admin/audit?actor=${admin.username}`, admin.jar)).json()) as {
      items: { action: string; targetLabel: string | null }[];
    };
    expect(audit.items[0]).toMatchObject({ action: "user.revoke_sessions", targetLabel: target.username });
  });

  it("toggles a user's secret theme on and off and logs both", async () => {
    const admin = await makeAdmin("audsecret");
    const target = await signUpTestUser(getServer().baseUrl, "audsecrett");
    const path = `/api/admin/users/${target.username}/secret-theme`;
    const me = async () => {
      const response = await get("/api/users/me", target.jar);
      expect(response.status).toBe(200);
      return (await response.json()) as { themeId: string; secretThemeUnlocked: boolean };
    };
    const detail = async () =>
      (await (await get(`/api/admin/users/${target.username}`, admin.jar)).json()) as UserDetail;

    expect((await post(path, { enabled: true }, admin.jar)).status).toBe(200);
    expect(await me()).toMatchObject({ themeId: "rose-pine", secretThemeUnlocked: true });
    expect((await detail()).user.secretThemeUnlocked).toBe(true);

    expect(
      (
        await apiRequest(
          getServer().baseUrl,
          "/api/users/me/theme",
          {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ themeId: "red-room" }),
          },
          target.jar,
        )
      ).status,
    ).toBe(200);

    expect((await post(path, { enabled: false }, admin.jar)).status).toBe(200);
    expect(await me()).toMatchObject({ themeId: "rose-pine", secretThemeUnlocked: false });
    expect((await detail()).user.secretThemeUnlocked).toBe(false);

    const audit = (await (await get(`/api/admin/audit?actor=${admin.username}`, admin.jar)).json()) as {
      items: { action: string; targetLabel: string | null }[];
    };
    expect(audit.items.slice(0, 2)).toMatchObject([
      { action: "user.disable_secret_theme", targetLabel: target.username },
      { action: "user.enable_secret_theme", targetLabel: target.username },
    ]);
  });

  it("rejects an invalid secret theme toggle", async () => {
    const admin = await makeAdmin("audsecretbad");
    const target = await signUpTestUser(getServer().baseUrl, "audsecretbadt");

    const response = await post(`/api/admin/users/${target.username}/secret-theme`, { enabled: "yes" }, admin.jar);
    expect(response.status).toBe(400);
  });
});
