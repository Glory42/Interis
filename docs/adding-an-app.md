# Adding the Expo/React Native mobile app

This guide is for the developer adding `apps/mobile` to the pnpm workspace. It covers workspace wiring, Expo/Metro/EAS notes, API/auth integration, local development, and CI. The repo does not contain a placeholder mobile app.

## Workspace basics

```bash
pnpm install                                  # from repo root only
pnpm add --filter @interis/mobile <package>   # add a mobile dependency
pnpm --filter @interis/mobile <script>
```

- Create the app at `apps/mobile` with package name `@interis/mobile`. `apps/*` is already in `pnpm-workspace.yaml`; no workspace glob change is needed.
- **Do not run `bun install`/`bun add`/`bunx`** in the mobile app; the only lockfile is root `pnpm-lock.yaml`. `bun run`/`bun test` remain repo/tool runtimes only where already used.
- Shared package dependencies use `workspace:*`:

```jsonc
// apps/mobile/package.json
{
  "name": "@interis/mobile",
  "private": true,
  "dependencies": {
    "@interis/contracts": "workspace:*",
    "@interis/theme": "workspace:*",
    "react": "…",
    "react-native": "…",
    "expo": "…"
  }
}
```

- Shared packages are source-first TypeScript (`exports` point at `src/index.ts`), platform-neutral, and have no DOM/Node/Bun APIs. Import them by package name; never reach into another app with relative paths (`apps/web`/`apps/api` internals are off-limits).
- No shared UI component package is planned: web and React Native render different primitives. Share `@interis/contracts` (wire shapes), `@interis/theme` (theme metadata/tokens), and `@interis/core` (pure logic); build mobile UI in `apps/mobile`.
- `nodeLinker: hoisted` is set in root `pnpm-workspace.yaml` for Metro/RN compatibility. Confirm it with the Expo SDK you pick (Expo monorepo docs); if Metro resolution needs extra hoisting, document the change here rather than switching the whole repo silently.

## Expo/React Native setup

### Metro config

Expo's Metro config must watch the workspace root and resolve packages from the root hoisted `node_modules`:

```js
// apps/mobile/metro.config.js
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");
const config = getDefaultConfig(projectRoot);

config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];
config.resolver.disableHierarchicalLookup = true;

module.exports = config;
```

`disableHierarchicalLookup` is optional depending on the Expo SDK/Metro version; verify against your Expo SDK's monorepo guidance.

### TypeScript / lint

- `apps/mobile/tsconfig.json` should extend `expo/tsconfig.base`, include the app source, and inherit strict settings. No root path alias into another app; consume workspace packages by name so `tsc` and Metro resolve the same modules.
- Use an Expo/React Native ESLint config for the app; do not import the web app's ESLint config. Add the package's `lint`/`typecheck` scripts so root/turbo-less pnpm filters and CI can run them.
- If you need shared TS config values, put only platform-neutral settings in `packages/config` later; don't make mobile extend `apps/web` configs.

### EAS Build / Expo tooling

- Keep the repo root lockfile/workspace (`pnpm-lock.yaml`, `pnpm-workspace.yaml`, root `packageManager` = pnpm 12.16.1, `.nvmrc` Node 26) committed; EAS clones the repo from the root and must install with pnpm from there.
- With EAS, set the project root to `apps/mobile` and commit `apps/mobile/eas.json`/app config there. EAS monorepos require the package manager/lockfile at repo root; verify a preview build before relying on it.
- Pin the pnpm/Node versions used by EAS to the repo versions (`packageManager`/README) so local and cloud installs match.

### Docker manifests

`apps/api/Dockerfile` and `apps/web/Dockerfile` copy workspace `package.json` manifests before a frozen pnpm install. When `apps/mobile/package.json` exists, add:

```dockerfile
COPY apps/mobile/package.json apps/mobile/package.json
```

to both Dockerfiles' deps stages so frozen workspace installs see the full workspace topology. Mobile itself does not need a Docker image.

## API and auth integration

- The API runs at `http://localhost:5000` in dev and `https://api.interis.gorkemkaryol.dev` in production (or your staging URL). Configure the base URL through Expo public env (`EXPO_PUBLIC_*`); never commit secrets in the mobile bundle.
- **Auth transport (ADR 0009):**
  - Native clients call `POST /api/auth/token/sign-up/email`, `POST /api/auth/token/sign-in/email`, `POST /api/auth/token/refresh`, `POST /api/auth/token/sign-out` and receive JSON `{ user, accessToken, accessTokenExpiresAt, refreshToken, refreshTokenExpiresAt }` — no cookies are set.
  - Store tokens in `expo-secure-store` (Keychain/Keystore), never AsyncStorage/localStorage.
  - Send `Authorization: Bearer <accessToken>` on API requests. On 401 due to an expired access token, call `POST /api/auth/token/refresh` with the stored refresh token; single-flight refresh so concurrent requests don't race the rotate-on-use refresh token (a replayed refresh token revokes the whole session).
  - `POST /api/auth/token/sign-out` with the refresh token revokes the session; clear tokens locally afterwards. Session listing/revocation, password/email/security-question/account deletion flows use the standard auth endpoints with the Bearer header.
  - Web and mobile sessions share the same session list/revocation; a mobile sign-in appears in web Settings → Account & security.
- **Contracts/OpenAPI:** use `@interis/contracts` schemas for validation/types and `packages/contracts/openapi.json` (OpenAPI 3.1, regenerated with `pnpm contracts:sync`) to generate/verify another client. App API evolution is additive (ADR 0008); unknown response fields must be tolerated.
- **Uploads:** avatar upload is a presigned R2 flow: `POST /api/uploads/request` `{ uploadType: "avatar", contentType, fileSizeBytes }` → `{ signedUrl, publicUrl }`, `PUT` bytes to `signedUrl`, then `POST /api/uploads/confirm` `{ uploadType: "avatar", publicUrl }`. The schemas are in `@interis/contracts`.

## Local development

```bash
docker compose up -d postgres db-proxy
pnpm --filter @interis/api db:migrate:local
pnpm dev                                      # API :5000 + web :5173
```

- Create a test account through the API/Web UI; film/serial data is fetched from TMDB lazily (set `TMDB_ACCESS_TOKEN` in `apps/api/.env`). Use `apps/web/.env` only for the web app; mobile needs its own API base URL env pointing at your machine/emulator:
  - iOS simulator: `http://localhost:5000`
  - Android emulator: `http://10.0.2.2:5000`
  - Physical device: use your machine's LAN IP (or a tunnel); configure the API URL in your Expo env.
- Native requests have **no browser `Origin`**; Bearer mutations work without one. If you test with **Expo Web** (dev server `http://localhost:8081`), add `http://localhost:8081` to `apps/api/.env`'s `CORS_ORIGIN` (comma-separated) so browser CORS/trusted-origin checks accept it. Do not weaken `CORS_ORIGIN` for native (no Origin is already handled).
- New device sessions show labels like `Expo Go on iOS` / `Expo app on Android` (from the User-Agent); a custom app User-Agent is welcome as long as it is not a crawler/headless UA (see `blockCrawlers`).

## Performance/security rules for mobile

- **No background polling/timers** against DB-backed endpoints. Refetch on app foreground/focus, pull-to-refresh, or after mutations; keep notifications fresh with push (not `setInterval`). Neon compute stays suspended only after 5 idle minutes.
- **Rate limits** are IP-keyed today (ADR 0010): 300 API requests/min, 60 mutation requests/min, 30 auth requests/min. A 429 uses `{ error: { message, code: "TOO_MANY_REQUESTS" } }` with `Retry-After` and `RateLimit-*` headers; honor `Retry-After` and back off. Natural carrier NAT sharing is why tight retry loops hurt everyone.
- **Push:** current push subscriptions are Web Push/VAPID only; native push needs a separate Expo/APNs/FCM token model and provider (out of scope for now). Don't build a WorkManager/background interval poll as a substitute.
- **Cache/security:** viewer-specific API responses are `private, no-store`; public reads may be edge-cached only for anonymous requests. Never put tokens in URLs/query strings or log them; use HTTPS in production.

## CI and adding the app

- Add an `apps/mobile` job to `.github/workflows/test-suite.yml` using the same pattern: checkout → setup pnpm/Node/Bun → one root `pnpm install --frozen-lockfile` → `pnpm --filter @interis/mobile typecheck/lint/test` (skip installs in the job; workspace install is shared). Add path filters if the smart-CI work lands.
- Add mobile paths to `lint-staged`/root scripts only if useful; keep the pnpm workspace install root-only.
- Do not add an empty placeholder `apps/mobile` before the real app exists; the workspace glob supports it automatically when the app is added.

## Handy references

- [AGENTS.md](../AGENTS.md) — repo conventions and commands
- [CONTRIBUTING.md](../CONTRIBUTING.md) — setup, architecture and quality checks
- [docs/adr/0008-api-contract-versioning-and-mobile-stability.md](./adr/0008-api-contract-versioning-and-mobile-stability.md)
- [docs/adr/0009-auth-transports-cookies-web-bearer-native.md](./adr/0009-auth-transports-cookies-web-bearer-native.md)
- [docs/adr/0010-rate-limit-strategy-for-native-clients.md](./adr/0010-rate-limit-strategy-for-native-clients.md)
- [apps/api/README.md](../apps/api/README.md) — API surface, auth and mobile client notes
- `packages/contracts/README.md` and `packages/contracts/openapi.json` — wire schemas/client artifact
- `packages/theme/README.md` — shared theme tokens/palettes
- `packages/core/README.md` — shared pure rules
