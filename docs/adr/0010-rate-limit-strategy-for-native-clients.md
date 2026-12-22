# Rate limits stay IP-scoped for now, with an explicit 429 contract

Native mobile clients can share public IPs behind carrier-grade NAT and Wi-Fi, and aggressive retry loops can amplify traffic. The rate limiters in `apps/api/src/commons/middlewares/rateLimiters.ts` currently run before authentication is resolved, keying the API (300/min) and mutation (60/min) buckets by `req.ip`.

## Decision

Keep IP-keyed rate limiting in this iteration and make the client contract explicit rather than moving limiters behind auth resolution.

- **Keep the existing IP-based buckets** for unauthenticated and authenticated traffic. The limiters are mounted before `requireAuth` in `src/index.ts`; deriving a reliable user/session key would require verifying JWT/session state before the limiter on every request or duplicating auth parsing, adding DB work to every request and opening a bypass via unverified tokens.
- **429 is a first-class contract**: rate-limited responses keep the unified error envelope `{ "error": { "message": "...", "code": "TOO_MANY_REQUESTS" } }`, include the standard `RateLimit-*` headers, and now also send `Retry-After` (seconds) calculated from the limiter's reset time.
- **Client behavior**: native/web clients treat 429 as retryable, respect `Retry-After` (or `RateLimit-Reset`), and never tight-loop; mobile refresh calls are single-flight and UI retries are user-driven or focus-driven, not timer polling.
- **Not changing per-user limits yet**: if mobile telemetry shows shared-IP throttling or abuse through authenticated endpoints, revisit with an auth-aware limiter (verify/resolve the session before limiting, or add a separate authenticated limiter mounted after `requireAuth` on protected routers). That is a deliberate future change, not a hidden assumption.

## Consequences

- No extra DB/JWT work on every API request; existing rate-limit tests and ceilings stay comparable.
- Carrier-NAT users may occasionally share an IP bucket; documented backoff + `Retry-After` limits impact, and the decision is easy to revisit with data.
- The 429 error shape and retry header are covered by integration tests and the shared `@interis/contracts` error envelope.

## Alternatives considered

- **Key authenticated requests by `Authorization` token string**: rejected — tokens are unverified before auth and rotate, making buckets forgeable/bypassable.
- **Resolve auth before rate limiting**: more accurate per-user limits, but adds token verification/session lookups to every limited request and couples middleware ordering; revisit if abuse or NAT noise justifies it.
- **Raise IP ceilings for mobile**: simple but weakens brute-force/spam protection for everyone.
