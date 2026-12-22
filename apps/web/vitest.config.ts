import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    env: {
      VITE_API_BASE_URL: "http://localhost",
    },
    // Custom wrapper around jsdom that restores Node's native fetch/
    // AbortController globals after jsdom installs its own incompatible
    // versions - see the file for why this is necessary for MSW-backed
    // network calls to work under jsdom. See also tests/support/setup.ts.
    environment: "./tests/support/environments/jsdom-native-fetch.ts",
    // jsdom refuses localStorage on its default opaque about:blank origin.
    environmentOptions: {
      jsdom: { url: "http://localhost:3000" },
    },
    setupFiles: ["./tests/support/setup.ts"],
    include: ["tests/**/*.{test,spec}.{ts,tsx}"],
    // Queries wait up to 5s (see tests/support/setup.ts); leave headroom.
    testTimeout: 20000,
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/routeTree.gen.ts", "src/**/*.d.ts"],
      // Floors sit a few points below the measured baseline so ordinary
      // drift doesn't block unrelated PRs, but a real regression does.
      thresholds: {
        lines: 71,
        statements: 71,
        functions: 73,
        branches: 77,
        // Keep the large feature/component directories from hiding behind
        // routes/boilerplate in the global average.
        "src/components/**": {
          lines: 75,
          functions: 78,
          branches: 80,
        },
        "src/features/**": {
          lines: 73,
          functions: 74,
          branches: 77,
        },
        "src/lib/**": {
          lines: 68,
          functions: 75,
          branches: 85,
        },
      },
    },
    clearMocks: true,
    restoreMocks: true,
    css: true,
    globals: true,
  },
});
