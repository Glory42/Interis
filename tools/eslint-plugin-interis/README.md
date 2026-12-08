# eslint-plugin-interis

Repo-local anti-slop rules. Plain ESM, no dependencies, loaded by the API, web, and e2e `eslint.config.js`. Vendored rather than published so a rule can change with the codebase.

| Rule | Rejects |
| --- | --- |
| `no-any-assertion` | `value as any` |
| `no-chained-type-assertions` | `value as unknown as Foo`, `value as any as Foo` |
| `no-conditional-empty-object-spread` | `{ ...(condition ? {} : { key }) }` |
| `no-focused-tests` | `test.only`, `it.only`, `describe.only` |
| `no-module-mocking` | `vi.mock`, `jest.mock`, Bun `mock.module` (with an explicit `allowFiles` list) |
| `no-raw-fetch` | raw `fetch()` outside the api client (with an explicit `allowFiles` list) |
| `no-refetch-interval` | React Query `refetchInterval` polling |
| `no-skipped-tests` | `test.skip`, `it.skip`, `describe.skip` |
| `require-async-handler` | route handlers not wrapped in `asyncHandler(...)` |

## Shared rules

`createRecommendedRules()` returns the rules every app enables. Tune the two
per-app knobs instead of copying the rule list:

```js
import interis, { createRecommendedRules } from "../../tools/eslint-plugin-interis/index.js";

rules: {
  ...createRecommendedRules({ maxLines: 330, moduleMockAllowFiles: [...] }),
},
```

Defaults are `maxLines: 380` and `moduleMockAllowFiles: []`.
`interis.configs.recommended` exposes those defaults for `extends`-style
consumers.

## SAFETY comments

A chained assertion is sometimes the honest option, usually at a driver or third-party boundary. Put the invariant immediately above the statement:

```ts
// SAFETY: node-postgres and neon-http expose the same query builder over the
// same schema, and nothing calls .transaction(); only the transport differs.
return drizzleNodePostgres(...) as unknown as ReturnType<typeof drizzleNeonHttp>;
```

The comment is a review aid, not proof. Do not use it to silence a cast you have not checked.

## Adding a rule

1. Add `rules/<name>.js` exporting `{ meta, create }`.
2. Register it in `index.js`.
3. Enable it in the relevant app `eslint.config.js`, or add it to
   `createRecommendedRules()` in `index.js` if every app needs it.
4. Add a valid/invalid case to `apps/api/tests/unit/lint/anti-slop-rules.test.ts`.

Keep syntax rules here. Rules that need the TypeScript program belong in `apps/*/eslint.typecheck.config.js`. Rules that need query patterns, import graphs, or database catalogs belong in a structural test or script, not this plugin.
