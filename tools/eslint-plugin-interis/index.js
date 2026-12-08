/**
 * Repo-local ESLint rules that reject patterns agents tend to produce.
 *
 * Kept dependency-free on purpose: these rules run inside both apps' existing
 * ESLint setup, so no extra package or build step is needed. Add rules here
 * when a convention can be checked from the syntax tree; leave semantic rules
 * (N+1 queries, writes on GET, broad cache invalidation) to review + skills.
 */

import { noAnyAssertion } from "./rules/no-any-assertion.js";
import { noChainedTypeAssertions } from "./rules/no-chained-type-assertions.js";
import { noConditionalEmptyObjectSpread } from "./rules/no-conditional-empty-object-spread.js";
import { noFocusedTests } from "./rules/no-focused-tests.js";
import { noModuleMocking } from "./rules/no-module-mocking.js";
import { noRawFetch } from "./rules/no-raw-fetch.js";
import { noRefetchInterval } from "./rules/no-refetch-interval.js";
import { noSkippedTests } from "./rules/no-skipped-tests.js";
import { requireAsyncHandler } from "./rules/require-async-handler.js";

/**
 * The rules every app shares. Apps can tune the file-length budget and the
 * explicit module-mock allowlist without copying the rule list again.
 */
export const createRecommendedRules = ({
  maxLines = 380,
  moduleMockAllowFiles = [],
} = {}) => ({
  "interis/no-any-assertion": "error",
  "interis/no-chained-type-assertions": "error",
  "interis/no-conditional-empty-object-spread": "error",
  "interis/no-focused-tests": "error",
  "interis/no-module-mocking": [
    "error",
    {
      // Deliberate service seams in unit tests. New module mocks need a
      // reason, not just a copy-paste of the nearest test.
      allowFiles: moduleMockAllowFiles,
    },
  ],
  "interis/no-refetch-interval": "error",
  "interis/no-skipped-tests": "error",
  "@typescript-eslint/no-non-null-assertion": "error",
  "max-lines": ["error", { max: maxLines, skipBlankLines: true, skipComments: true }],
});

const plugin = {
  meta: {
    name: "eslint-plugin-interis",
    version: "0.0.0",
  },
  rules: {
    "no-any-assertion": noAnyAssertion,
    "no-chained-type-assertions": noChainedTypeAssertions,
    "no-conditional-empty-object-spread": noConditionalEmptyObjectSpread,
    "no-focused-tests": noFocusedTests,
    "no-module-mocking": noModuleMocking,
    "no-raw-fetch": noRawFetch,
    "no-refetch-interval": noRefetchInterval,
    "no-skipped-tests": noSkippedTests,
    "require-async-handler": requireAsyncHandler,
  },
  configs: {},
};

plugin.configs.recommended = {
  plugins: { interis: plugin },
  rules: createRecommendedRules(),
};

export default plugin;
