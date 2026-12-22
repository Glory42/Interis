# @interis/contracts

The single TypeScript/Zod source of truth for the app-facing (web + future Expo/RN) HTTP wire contract.

- `src/index.ts` re-exports schemas/types/constants by domain: shared media/diary/profile primitives, errors, pagination, auth/token transport, media detail/archive, lists, reviews, social/feed, interactions, notifications, uploads.
- `src/shared.ts` holds the web app's existing response/input schemas moved here so `apps/web/src/types/api.ts` is just a re-export.
- `openapi.json` is generated from the same Zod schemas (`pnpm contracts:sync`) and checked for staleness (`pnpm contracts:check`).
- `apps/api` imports shared request schemas (auth sign-up/sign-in/refresh, uploads, interactions) from here; internal-only DTOs/queries and Drizzle entities stay in `apps/api`.
- No Node/Bun/DOM APIs are used in the package; native clients can import the schemas and types directly.

Evolution policy: app API changes are additive (ADR 0008). Update schemas + contract tests + `openapi.json` when a wire shape changes.
