# Mobile clients need an additive app API contract

Web and API deploy together, so a breaking API change is barely noticeable: update both sides and ship. A store-installed mobile app is different — old versions remain in use for months, so a renamed field or changed response shape breaks users who have not updated. At the same time, the existing public widget API (`/api/public/*`) is already an external contract with its own read-only behavior and must not be broken by app-facing changes.

## Decision

Treat the app-facing HTTP API as an explicit, additive contract and keep the public widget API separate.

- **Two contracts with different rules**:
  - `/api/public/*` remains the read-only, unauthenticated widget API. It stays backward-compatible for external widgets; changes are additive and documented in `apps/docs`.
  - The app API (`/api/*`, used by web and mobile) has its wire contract in `@interis/contracts`, with Zod schemas/types, shared error envelope `{ error: { message, code, details? } }`, pagination shapes and generated OpenAPI/JSON Schema.
- **Additive evolution by default**: add new endpoints/fields and optional parameters; keep existing field names, types, status codes and semantics. Clients must ignore unknown JSON fields, and new enum/union values must be introduced with client tolerance in mind. Do not repurpose a field or change its meaning silently.
- **Versioning only for genuine breaks**: keep the existing `/api/*` paths unversioned while changes are additive. If a breaking change is unavoidable, introduce a new versioned path (or parallel endpoint) and keep the previous version working through a documented deprecation window (at least one mobile release cycle; longer for changes affecting older store versions). Never silently remove an old shape.
- **Contract tests as enforcement**: representative API responses are checked against the shared schemas in CI; PRs that change app wire shapes must update `@interis/contracts`, its generated schema, and contract tests in the same change. `pnpm lint:arch` / PR checklist point contributors at this rule.
- **Scope of the contract**: mobile-facing auth/token flows, profiles, films/series/media, diary, reviews, lists, feed, interactions, notifications (inbox/read), uploads and shared errors/pagination. Admin console endpoints, internal debug routes and database entities are not public contract.
- **OpenAPI/JSON Schema is a build artifact**: generated from the same Zod source and documented alongside `apps/docs` or the contract package so the mobile developer can generate/verify a client independent of TypeScript.
- **Compatibility workflow**: when deprecating, document the replacement and removal window in the root docs/ADR/deprecation notes, add tests for the new shape, and keep the old shape until the window passes.

## Consequences

- API changes become slower and more deliberate: new fields are additive, and breaking changes require a versioned path plus a removal plan.
- Mobile can ship against a documented contract and learn about new fields without a coordinated web/API deploy.
- The `@interis/contracts` package, contract tests and generated schema are required infrastructure (not optional docs); keeping them in sync is part of the API PR cost.
- Web benefits too: its own duplicated response schemas/parsers converge on the same contract, catching server/client drift earlier.

## Alternatives considered

- **Separate mobile-only API**: duplicates business logic and auth/rate-limit behavior; unacceptable long-term.
- **Version every endpoint from day one (`/api/v1`)**: unnecessary migration churn now; reserve versioning for the first genuine break and keep additive policy as the default.
- **No policy (web/API lockstep forever)**: breaks installed mobile apps on routine refactors and makes external client support impossible.
