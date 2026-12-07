const TEST_NAMES = new Set(["test", "it", "describe"]);

const isSkippedCall = (callee) =>
  callee?.type === "MemberExpression" &&
  callee.object?.type === "Identifier" &&
  TEST_NAMES.has(callee.object.name) &&
  callee.property?.type === "Identifier" &&
  callee.property.name === "skip";

/**
 * Skipped tests are deferred work that never shows up in CI. Either fix the
 * test or delete it; a permanent `.skip` is dead weight with a green check.
 */
export const noSkippedTests = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow skipped tests (`test.skip`, `it.skip`, `describe.skip`).",
    },
    messages: {
      skipped:
        "Do not commit a skipped test. Fix it or delete it; a permanent `.skip` is untested code that CI still reports as green.",
    },
    schema: [],
  },

  create(context) {
    return {
      CallExpression(node) {
        if (isSkippedCall(node.callee)) {
          context.report({ node, messageId: "skipped" });
        }
      },
    };
  },
};
