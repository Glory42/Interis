import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";
import interis from "../../tools/eslint-plugin-interis/index.js";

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
      "interis/no-any-assertion": "error",
      "interis/no-chained-type-assertions": "error",
      "interis/no-conditional-empty-object-spread": "error",
      "interis/no-focused-tests": "error",
      "interis/no-module-mocking": "error",
      "interis/no-refetch-interval": "error",
      "interis/no-skipped-tests": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "max-lines": ["error", { max: 380, skipBlankLines: true, skipComments: true }],
    },
  },
]);
