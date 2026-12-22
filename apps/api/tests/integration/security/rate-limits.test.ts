import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { errorEnvelopeSchema } from "@interis/contracts";
import { apiRequest } from "../../support/app/http-client";
import {
  startTestServer,
  type RunningTestServer,
} from "../../support/app/test-server";

describe("rate limiting", () => {
  let testServer: RunningTestServer | null = null;

  const getServer = (): RunningTestServer => {
    if (!testServer) {
      throw new Error("Test server is not running");
    }

    return testServer;
  };

  beforeAll(async () => {
    // These tests exercise the real production ceilings, not the relaxed
    // NODE_ENV=test defaults every other integration test file relies on.
    testServer = await startTestServer({
      rateLimiterOverrides: { auth: 30, mutation: 60 },
    });
  });

  afterAll(async () => {
    if (!testServer) {
      return;
    }

    await testServer.close();
    testServer = null;
  });

  it("returns the shared 429 envelope with Retry-After once the auth limiter ceiling (30/min) is exceeded", async () => {
    const statuses: number[] = [];
    let limitedResponse: Response | null = null;

    for (let i = 0; i < 31; i += 1) {
      const response = await apiRequest(
        getServer().baseUrl,
        "/api/auth/token/refresh",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({}),
        },
      );
      statuses.push(response.status);
      if (response.status === 429) limitedResponse = response;
    }

    expect(statuses.at(-1)).toBe(429);
    if (!limitedResponse) throw new Error("Expected a 429 response");
    const body = await limitedResponse.json();
    expect(errorEnvelopeSchema.safeParse(body).success).toBe(true);
    expect((body as { error: { code: string } }).error.code).toBe("TOO_MANY_REQUESTS");
    expect(limitedResponse.headers.get("ratelimit-limit")).toBe("30");
    expect(Number(limitedResponse.headers.get("retry-after"))).toBeGreaterThan(0);
  });

  it("returns 429 with the shared envelope once the mutation limiter ceiling (60/min) is exceeded", async () => {
    const statuses: number[] = [];
    let limitedResponse: Response | null = null;

    for (let i = 0; i < 61; i += 1) {
      const response = await apiRequest(
        getServer().baseUrl,
        "/api/__no_such_mutation_route__",
        { method: "POST" },
      );
      statuses.push(response.status);
      if (response.status === 429) limitedResponse = response;
    }

    expect(statuses.at(-1)).toBe(429);
    if (!limitedResponse) throw new Error("Expected a 429 response");
    const body = await limitedResponse.json();
    expect(errorEnvelopeSchema.safeParse(body).success).toBe(true);
    expect((body as { error: { code: string } }).error.code).toBe("TOO_MANY_REQUESTS");
    expect(Number(limitedResponse.headers.get("retry-after"))).toBeGreaterThan(0);
  });
});
