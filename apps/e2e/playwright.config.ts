import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:5173";
const apiBaseURL = process.env.E2E_API_BASE_URL ?? "http://127.0.0.1:5000";
// E2E_BASE_URL/E2E_API_BASE_URL previously only changed the webServer health-
// check URL below, not the port the spawned servers actually bind to -
// setting a non-default value would just time out waiting for a server that
// was never told to listen there. Deriving the port to hand each server
// keeps this option genuinely usable, e.g. to run an isolated e2e stack
// alongside an already-running local dev server on the default ports.
const webPort = new URL(baseURL).port || "5173";
const apiPort = new URL(apiBaseURL).port || "5000";

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // A retry that turns red into green is still a flake - fail CI when it
  // happens instead of letting the suite slowly become unreliable.
  failOnFlakyTests: Boolean(process.env.CI),
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: /.*\.mobile\.spec\.ts/,
    },
    {
      // Mobile-only specs plus the smoke suite at the 390px layout width.
      name: "mobile-chromium",
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } },
      testMatch: ["**/smoke/**/*.spec.ts", "**/*.mobile.spec.ts"],
    },
  ],
  // Auto-starts both servers so journeys exercise the real app instead of a
  // mock: the API entrypoint and the built web app served through `vite
  // preview`, so E2E runs what ships - no dev-only router devtools
  // polluting the accessibility tree / overlapping the mobile tab bar, and
  // production-only build issues surface. Skipped only via
  // E2E_SKIP_WEBSERVER, for the rare case both are already running (e.g.
  // manual local debugging against `pnpm dev`).
  webServer: process.env.E2E_SKIP_WEBSERVER
    ? undefined
    : [
        {
          command: "pnpm run start",
          cwd: "../api",
          url: `${apiBaseURL}/api/health`,
          reuseExistingServer: false,
          timeout: 60_000,
          // Must match baseURL exactly (the browser's real Origin header
          // has to pass requireTrustedOriginForMutations) - previously
          // relied on apps/api/.env's own CORS_ORIGIN, which silently
          // breaks the moment baseURL differs from whatever's in that
          // file (e.g. a custom E2E_BASE_URL, or just localhost vs
          // 127.0.0.1 - the default baseURL is 127.0.0.1, and .env's
          // documented default is "localhost", which are different
          // origins for CORS purposes).
          env: { PORT: apiPort, CORS_ORIGIN: baseURL },
        },
        {
          // --port/--strictPort so a custom E2E_BASE_URL actually binds
          // there instead of Vite silently falling back to 5173 (or the
          // next free port) when the requested one looks busy.
          // `--mode preview` keeps the local/prod-only VITE_API_BASE_URL out
          // of the build so the app talks to the local API through the
          // preview proxy below (matching the repo's start:web script).
          command: `pnpm run build:preview && pnpm exec vite preview --mode preview --port ${webPort} --strictPort`,
          cwd: "../web",
          url: baseURL,
          reuseExistingServer: false,
          timeout: 180_000,
          env: { VITE_API_PROXY_TARGET: apiBaseURL },
        },
      ],
});
