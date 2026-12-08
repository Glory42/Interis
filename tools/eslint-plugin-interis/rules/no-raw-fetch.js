const propertyNameOf = (node) => {
  if (node?.type === "Identifier") return node.name;
  if (node?.type === "Literal") return node.value;
  return null;
};

const isFetchCallee = (node) => {
  if (node?.type === "Identifier") return node.name === "fetch";
  if (node?.type !== "MemberExpression") return false;

  const objectName = propertyNameOf(node.object);
  const propertyName = propertyNameOf(node.property);
  if (!propertyName || propertyName !== "fetch") return false;

  return objectName === "window" || objectName === "globalThis";
};

/**
 * The web app routes every JSON request through apiRequest() so cookies,
 * timeouts and error parsing stay in one place. Raw fetch is reserved for the
 * three streaming/upload/blob paths that genuinely need a different shape.
 */
export const noRawFetch = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow raw fetch() outside the api client and allowlisted streaming paths.",
    },
    messages: {
      rawFetch:
        "Use apiRequest() from @/lib/api-client instead of raw fetch(). It includes cookies, timeouts and consistent error parsing. If this is a streaming, upload or blob response that apiRequest cannot express, add the file to the rule's allowFiles list.",
    },
    schema: [
      {
        type: "object",
        properties: {
          allowFiles: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
  },

  create(context) {
    const allowFiles = context.options[0]?.allowFiles ?? [];
    const filename = context.filename.split("\\").join("/");

    if (allowFiles.some((suffix) => filename.endsWith(suffix))) {
      return {};
    }

    return {
      CallExpression(node) {
        if (isFetchCallee(node.callee)) {
          context.report({ node, messageId: "rawFetch" });
        }
      },
    };
  },
};
