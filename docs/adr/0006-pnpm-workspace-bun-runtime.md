# pnpm owns the workspace; Bun stays the runtime

The repository started as a root orchestration package plus four independent apps (`apps/api`, `apps/web`, `apps/docs`, `apps/e2e`), each with its own `bun.lock` and `node_modules`. That was fine while every app was a separate Bun project, but it made shared workspace packages, consistent dependency versions, and onboarding a future Expo/React Native app harder: every app had its own lockfile and install step, and root scripts just `cd`-ed between directories.

Bun is still required at runtime: the API uses `Bun.password`, tests use `bun:test`, and repo tools in `tools/` are plain TypeScript executed by Bun. The question was only who should own dependency resolution and workspace topology.

## Decision

pnpm owns packages and the workspace; Bun remains the runtime.

- **One pnpm workspace**: `pnpm-workspace.yaml` includes `apps/*` and reserves `packages/*`; there is one root `pnpm-lock.yaml` and no `bun.lock` anywhere.
- **pnpm for package operations**: install, add, workspace filters and local binaries use `pnpm install`, `pnpm add --filter <package>`, and `pnpm exec <tool>`. Do not run `bun install`, `bun add`, or `bunx` for local tools — those create a competing lockfile/layout. CI fails if a `bun.lock` is committed.
- **Bun for runtime/scripts where Bun matters**: API `dev`/`start`/`test` scripts, `tools/*` scripts, and package scripts that explicitly invoke `bun` keep running on Bun. Root scripts use `pnpm --filter <package>` to reach each app. Frontend/Astro/Vite tooling runs through Node/pnpm as normal.
- **Pinned toolchain**: `packageManager` pins pnpm 12.16.1, `.nvmrc` pins Node 26, and root `engines` requires Node >=26.
- **Hoisted `node_modules`**: `pnpm-workspace.yaml` sets `nodeLinker: hoisted`. pnpm 12 reads project settings from the workspace file rather than `.npmrc`. Flat `node_modules` is the layout React Native/Metro and native tooling expect for the future `apps/mobile`.
- **Workspace settings in `pnpm-workspace.yaml`**: catalogs align shared dependency versions (`zod`, `typescript`, ESLint tooling), `allowBuilds` explicitly allows native postinstall scripts (`esbuild`, `msw`, `sharp`), and `permissions` denies dependency-provided agent skills for third-party packages so they cannot modify `.claude/skills`.
- **CI, Docker, and deploy builds** install from the repo root with `pnpm install --frozen-lockfile` (filtered to the app where useful) and run app scripts with pnpm filters. Docker uses a Node/pnpm dependency stage and keeps Bun in the runtime stage; `HUSKY=0` skips the root git-hook prepare in CI images. Render and Cloudflare Pages build from the workspace root and are documented in [`DEPLOYMENT.md`](../../DEPLOYMENT.md).

## Consequences

- CI/build images need both Node/pnpm (install/build/tooling) and Bun (API/runtime tasks). This is a deliberate two-toolchain cost.
- pnpm's hoisted linker gives up strict isolated `node_modules`; apps can accidentally rely on transitive hoisted deps. Catalogs and review still keep versions aligned, and moving to isolated would require validating the Expo/Metro toolchain first.
- Contributors and agents must never run `bun install`/`bunx`; [`AGENTS.md`](../../AGENTS.md) and [`CONTRIBUTING.md`](../../CONTRIBUTING.md) carry the operational command reference.
- Tool versions can drift within semver ranges on a fresh pnpm install. Keep versions that affect codegen/lint/browser tests pinned or cataloged, and review lockfile changes like dependency PRs.

## Alternatives considered

- **Bun workspaces**: one toolchain and faster installs, but fewer workspace/catalog controls and a less-proven Expo/React Native story. pnpm was chosen deliberately for multi-app/multi-team growth.
- **Keep per-app lockfiles**: rejected — shared packages and mobile onboarding would need duplicated installs and lockfile synchronization.
- **Isolated pnpm linker**: rejected as the default because React Native/Metro and native builds are more reliable with hoisted `node_modules`; revisit only with an Expo validation spike.
