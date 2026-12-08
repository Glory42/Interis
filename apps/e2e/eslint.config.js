import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";
import interis, { createRecommendedRules } from "../../tools/eslint-plugin-interis/index.js";

export default defineConfig([
  globalIgnores(["test-results", "playwright-report"]),
  {
    files: ["**/*.ts"],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    plugins: { interis },
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.node,
    },
    rules: {
      ...createRecommendedRules(),
    },
  },
]);
