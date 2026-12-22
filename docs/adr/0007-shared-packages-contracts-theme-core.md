# Share contracts, theme tokens, and pure logic — not UI components

The web app is React DOM with Tailwind/Radix; the future mobile app is Expo/React Native with native primitives. Both talk to the same API and must present the same themes and product rules. The monorepo makes it tempting to extract a shared component library, but a web `<button>` and a native `<Pressable>` have different rendering, styling, accessibility and navigation models; a shared UI package would either force mobile through web abstractions or become a lowest-common-denominator wrapper.

What actually drifts without a shared home is lower in the stack: API request/response shapes (currently duplicated between backend DTOs and `apps/web/src/types/api.ts`), theme IDs/token values, and small pure rules such as rating conversion and formatting.

## Decision

Share the platform-neutral layer; let each client own its UI.

- **Dependency direction**: apps may depend on `packages/*` via `workspace:*`; apps must never import from another app (web cannot import from mobile/API internals, and vice versa).
- **Packages are platform-neutral TypeScript**: no DOM/browser APIs, no Node/Bun APIs, no Drizzle entities or server-only code. Initially packages export TypeScript source directly (`exports` points at `src/index.ts`) so Vite, Metro, and Bun all transpile them without a build step. Add a build only if a package is published outside the monorepo.
- **Planned shared packages**:
  - `@interis/contracts` — the wire contract for app-facing API requests/responses (Zod schemas + inferred types + shared constants), shared error envelope and pagination shapes, generated OpenAPI/JSON Schema, and contract tests. Admin/internal endpoints and database models stay in `apps/api`.
  - `@interis/theme` — theme IDs, palette/token values and registry metadata as plain TS/JSON consumed by web (CSS/registry validation) and mobile styles.
  - `@interis/core` — only when a genuinely shared pure helper exists (e.g. rating scale conversion, formatting rules). No speculative empty package.
  - `@interis/api-client` — later, when mobile has real needs; a shared request/validation layer with a pluggable auth transport (web cookies vs native Bearer tokens), not before.
- **No shared UI component package** between web and native. Share tokens, fonts/assets/brand metadata, icons where portable, and pure logic; render UI in each app's own layer. Keep accessibility/motion rules documented per platform.
- **Contracts are the mobile boundary**: `@interis/contracts` describes only the HTTP wire shapes (not server internals), is validated in contract tests, and is also emitted as OpenAPI/JSON Schema so non-TypeScript clients (or tooling) can consume the same contract.
- Shared only with a real second consumer; extracting code speculatively or moving app-specific UI into packages is avoided.

## Consequences

- The mobile app can import contracts/theme/core from the workspace, but it owns its components, navigation, and styling primitives.
- `apps/web/src/types/api.ts` and backend DTOs gradually converge on `@interis/contracts`; internal-only request DTOs stay in API modules.
- Adding a package requires updating tests/CI coverage and keeping it free of platform APIs. Existing audits (theme parity, env docs, contracts) remain the guardrails.
- Generated OpenAPI/JSON Schema becomes part of the contract workflow, not a hand-maintained parallel doc.

## Alternatives considered

- **Shared React Native Web / Tamagui-style UI kit**: large upfront theming/runtime cost and compromises both web DOM and native UX; not justified for four existing themes and a small team.
- **No shared packages (copy types/themes into mobile)**: guaranteed drift in API shapes and theme values; mobile development becomes reverse-engineering.
- **Share Drizzle entity/types directly with clients**: leaks server schema and persistence concerns; a stable wire contract is the right boundary.
