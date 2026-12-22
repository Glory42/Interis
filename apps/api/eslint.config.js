import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";
import interis, { createRecommendedRules } from "../../tools/eslint-plugin-interis/index.js";

export default defineConfig([
  globalIgnores(["dist", "drizzle", "coverage"]),
  {
    files: ["**/*.ts"],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    plugins: { interis },
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.node,
    },
    rules: {
      ...createRecommendedRules({
        moduleMockAllowFiles: [
          "tests/integration/media/watch-providers-route.test.ts",
          "tests/integration/people/person-credits-route.test.ts",
          "tests/integration/public/serial-progress.test.ts",
          "tests/integration/tv/season-progress.test.ts",
          "tests/integration/tv/up-next.test.ts",
          "tests/unit/auth/session.service.test.ts",
          "tests/unit/films/films-archive-tmdb-service.test.ts",
          "tests/unit/films/films-cache-service.test.ts",
          "tests/unit/moderation/moderation-service.test.ts",
          "tests/unit/notifications/notifications-service.test.ts",
          "tests/unit/reports/reports-service.test.ts",
          "tests/unit/search/search-service.test.ts",
        ],
      }),
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      // Express's Request<Params, ResBody, ReqBody, Query> generic idiomatically
      // uses `{}` for unused positions throughout this codebase's controllers.
      "@typescript-eslint/no-empty-object-type": ["error", { allowObjectTypes: "always" }],
    },
  },
  {
    // Express does not catch rejected promises from async handlers. Keep the
    // check scoped to route files, where the convention applies.
    files: ["src/modules/**/*.routes.ts"],
    rules: {
      "interis/require-async-handler": "error",
    },
  },
  {
    // Match both `tests/...` (cwd = app) and `apps/api/tests/...` (lint-staged
    // from the repo root).
    files: ["**/tests/**/*.ts"],
    rules: {
      // Test doubles intentionally build only the fields the code under test
      // reads, then assert the fixture to the full response type. Tests also
      // use `!` for fixture indexing; production code has no such excuse.
      "interis/no-chained-type-assertions": "off",
      "@typescript-eslint/no-non-null-assertion": "off",
    },
  },
]);
