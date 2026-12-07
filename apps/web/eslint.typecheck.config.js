import { defineConfig, globalIgnores } from "eslint/config";
import baseConfig from "./eslint.config.js";

/**
 * Type-aware anti-slop pass. Kept separate from the fast syntax lint because
 * typescript-eslint has to build the TS program (~30s for the whole app).
 * CI and the pre-push hook run it; lint-staged keeps the fast rules only.
 */
export default defineConfig([
  ...baseConfig,
  globalIgnores(["src/routeTree.gen.ts"]),
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/no-unnecessary-type-assertion": "error",
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "as", objectLiteralTypeAssertions: "never" },
      ],
    },
  },
]);
