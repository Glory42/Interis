# syntax=docker/dockerfile:1

# Build context is the repo root so pnpm can resolve the workspace lockfile.
FROM node:26-slim AS deps
WORKDIR /app
RUN npm install --global pnpm@12.16.1
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json
COPY apps/e2e/package.json apps/e2e/package.json
COPY apps/docs/package.json apps/docs/package.json
COPY apps/mobile/package.json apps/mobile/package.json
RUN HUSKY=0 pnpm install --frozen-lockfile --filter @interis/web...

FROM oven/bun:1 AS base
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/web ./apps/web
WORKDIR /app/apps/web
EXPOSE 5173

FROM base AS dev
CMD ["bun", "run", "dev", "--", "--host", "0.0.0.0"]

FROM base AS prod
RUN bun run build
EXPOSE 4173
CMD ["bun", "run", "preview", "--", "--host", "0.0.0.0", "--port", "4173"]
