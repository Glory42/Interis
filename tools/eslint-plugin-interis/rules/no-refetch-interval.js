/**
 * Polling a DB-backed endpoint keeps Neon compute awake around the clock. A
 * single 60s unread-count poll exhausted the Free plan's compute hours
 * (2026-10-21), so refetchInterval is a hard no outside a deliberate exception.
 */
export const noRefetchInterval = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow refetchInterval polling on React Query queries.",
    },
    messages: {
      refetchInterval:
        "Do not poll with refetchInterval. It keeps Neon compute awake whenever a tab is open; refetch on window focus, mount, or mutation instead.",
    },
    schema: [],
  },

  create(context) {
    const checkProperty = (node) => {
      const key = node.key;
      const name =
        key?.type === "Identifier" ? key.name : key?.type === "Literal" ? key.value : null;

      if (name !== "refetchInterval") return;

      context.report({ node, messageId: "refetchInterval" });
    };

    return {
      Property: checkProperty,
      JSXAttribute(node) {
        if (node.name?.type === "JSXIdentifier" && node.name.name === "refetchInterval") {
          context.report({ node, messageId: "refetchInterval" });
        }
      },
    };
  },
};
