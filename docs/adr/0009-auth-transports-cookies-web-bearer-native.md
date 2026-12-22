# Cookie sessions for web, Bearer tokens for native clients — one auth core

The current API authenticates web users with httpOnly JWT access + rotating refresh cookies. That is the right browser security model (JavaScript cannot read the tokens and the existing trusted-origin mutation guard covers cookie CSRF), but a native Expo/React Native app cannot rely on browser cookie semantics for secure storage and explicit refresh control. Duplicating an auth service or session table for mobile would create rotating-session, reuse-detection and revocation drift.

## Decision

One auth/session core, two transport adapters.

- **Shared core**: the same `TokenService` (signed JWT access tokens), opaque refresh tokens with rotation and reuse detection, `auth_sessions` table, password hashing, suspension/admin checks, logout/revocation and account deletion serve both clients. No second token format or session table.
- **Web stays on cookies**: sign-up/sign-in still set httpOnly, Secure, SameSite cookies and return only `{ user }`; `requireAuth` keeps transparent cookie refresh for stale access tokens; no access/refresh token bodies are exposed in web responses or stored in browser JS/localStorage. Existing trusted-origin mutation protection stays.
- **Native uses Bearer tokens**: native clients call explicit token endpoints and store the returned access/refresh tokens in SecureStore/Keychain/Keystore (not AsyncStorage/localStorage), and send `Authorization: Bearer <accessToken>` on API requests. Proposed native routes (implemented in the auth PR):
  - `POST /api/auth/token/sign-up/email` — sign up and return user + token pair.
  - `POST /api/auth/token/sign-in/email` — sign in and return user + token pair.
  - `POST /api/auth/token/refresh` — rotate the refresh token and return user + new token pair.
  - `POST /api/auth/token/sign-out` — revoke the session identified by the supplied refresh token.
  - Token responses carry `accessToken`, `refreshToken`, `accessTokenExpiresAt`, `refreshTokenExpiresAt` (and `user` where applicable); response/request shapes live in `@interis/contracts`.
  - Existing authenticated mutations and account flows work with Bearer via the shared middleware; mobile performs its own single-flight refresh loop against `/api/auth/token/refresh` when an access token expires (no server-side transparent refresh for Bearer requests).
- **Token reading precedence**: auth helpers accept `Authorization: Bearer …` first, then fall back to the existing access/refresh cookies. Cookie refresh remains cookie-only. Both transports resolve the same viewer/session fields (`req.user`, `req.session`), so controllers, suspension checks and admin guards are transport-agnostic.
- **Cache and viewer awareness**: requests with either auth cookies or an `Authorization` header are authenticated for cache purposes — viewer-dependent responses must be `private, no-store`, and `hasAuthCookie`-style helpers become credential-aware. Cloudflare cache rules explicitly bypass requests carrying `Authorization`; anonymous public reads keep `Vary: Cookie`.
- **CSRF/origin rules**: cookie mutations keep `requireTrustedOriginForMutations`; native Bearer mutations have no browser Origin and are not ambient credentials (a malicious cross-origin page cannot attach the header without a CORS preflight, which the existing trusted-origin CORS rejects). Never copy a Bearer token into a cookie or accept tokens from query strings.
- **Sessions/device metadata**: session listing includes device labels for Expo/iOS/Android app user-agents; sessions can be revoked across web/mobile from either client. Native sessions initially share the existing refresh TTL; a longer per-session mobile TTL can be stored on the session row later rather than creating separate auth infrastructure.

## Consequences

- Mobile gets a clean token flow while web's cookie security model and existing tests/behavior stay unchanged.
- New endpoints, header parsing, cache-control handling, Cloudflare bypass documentation, contract schemas and tests are required in the auth PR; native refresh retry races are the client's responsibility (single-flight refresh).
- The auth session reducer must always consider both transports for viewer state, or mobile users will see logged-out responses on public cached reads.
- Push notifications remain web-push-only; native device push tokens are a separate future provider workstream, not part of this transport decision.

## Alternatives considered

- **Use cookies on native via RN's cookie jar**: fragile across platforms/WebViews and gives less control over secure storage, refresh rotation and logout; rejected.
- **Fork auth/session logic or tables per client**: high drift/security risk; rejected.
- **Move web to Bearer tokens too**: loses httpOnly cookie protection for no benefit and risks breaking the existing web auth flow; rejected.
