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
import { noRefetchInterval } from "./rules/no-refetch-interval.js";
import { noSkippedTests } from "./rules/no-skipped-tests.js";

export default {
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
    "no-refetch-interval": noRefetchInterval,
    "no-skipped-tests": noSkippedTests,
  },
};
