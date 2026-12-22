import { describe, expect, it } from "bun:test";
import {
  getBearerTokenFromHeaders,
  hasAuthorizationHeader,
} from "../../../src/commons/auth/authorization.helper";

describe("authorization header helper", () => {
  it("parses a Bearer token case-insensitively and ignores surrounding whitespace", () => {
    expect(getBearerTokenFromHeaders({ authorization: "Bearer abc.def.ghi" })).toBe("abc.def.ghi");
    expect(getBearerTokenFromHeaders({ authorization: "bearer abc" })).toBe("abc");
    expect(getBearerTokenFromHeaders({ authorization: "  Bearer   abc  " })).toBe("abc");
  });

  it("returns null for missing, non-Bearer, or malformed authorization headers", () => {
    expect(getBearerTokenFromHeaders({})).toBeNull();
    expect(getBearerTokenFromHeaders({ authorization: "Basic dXNlcjpwYXNz" })).toBeNull();
    expect(getBearerTokenFromHeaders({ authorization: "Bearer" })).toBeNull();
    expect(getBearerTokenFromHeaders({ authorization: "Bearer a b" })).toBeNull();
  });

  it("detects whether any non-empty Authorization header is present", () => {
    expect(hasAuthorizationHeader({})).toBe(false);
    expect(hasAuthorizationHeader({ authorization: "   " })).toBe(false);
    expect(hasAuthorizationHeader({ authorization: "Bearer abc" })).toBe(true);
    expect(hasAuthorizationHeader({ authorization: "Basic abc" })).toBe(true);
  });
});
