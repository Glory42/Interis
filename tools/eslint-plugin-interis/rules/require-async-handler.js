const HTTP_METHODS = new Set([
  "get",
  "post",
  "put",
  "patch",
  "delete",
  "all",
  "options",
  "head",
]);

const propertyNameOf = (node) => {
  if (node?.type === "Identifier") return node.name;
  if (node?.type === "Literal") return node.value;
  return null;
};

const isRouterFactory = (node) => {
  if (node?.type !== "CallExpression") return false;

  const callee = node.callee;
  if (callee?.type === "Identifier" && callee.name === "Router") return true;

  return (
    callee?.type === "MemberExpression" &&
    propertyNameOf(callee.object) === "express" &&
    propertyNameOf(callee.property) === "Router"
  );
};

const isAsyncHandlerCall = (node) =>
  node?.type === "CallExpression" &&
  node.callee?.type === "Identifier" &&
  node.callee.name === "asyncHandler";

/**
 * Express does not catch rejected promises from async handlers, so an
 * unwrapped handler crashes the process instead of reaching the error
 * middleware. Every router verb must end with an asyncHandler(...) handler.
 * Track routers created with Router() so middleware routers (meta, og, ...)
 * are checked too, not only variables literally named "router".
 */
export const requireAsyncHandler = {
  meta: {
    type: "problem",
    docs: {
      description: "Require route handlers to be wrapped in asyncHandler().",
    },
    messages: {
      asyncHandler:
        "Wrap the route handler in asyncHandler(...). Express does not catch rejected promises; an async handler that throws would crash the process instead of reaching the error middleware.",
    },
    schema: [],
  },

  create(context) {
    const routers = new Set();
    const wrappedHandlers = new Set();

    return {
      VariableDeclarator(node) {
        if (node.id?.type !== "Identifier") return;

        if (isRouterFactory(node.init)) {
          routers.add(node.id.name);
          return;
        }

        if (isAsyncHandlerCall(node.init)) {
          wrappedHandlers.add(node.id.name);
        }
      },

      CallExpression(node) {
        const callee = node.callee;
        if (callee?.type !== "MemberExpression") return;
        if (callee.object?.type !== "Identifier" || !routers.has(callee.object.name)) return;

        const method = propertyNameOf(callee.property);
        if (!method || !HTTP_METHODS.has(method)) return;

        const handler = node.arguments[node.arguments.length - 1];
        if (!handler) return;
        if (isAsyncHandlerCall(handler)) return;
        if (handler.type === "Identifier" && wrappedHandlers.has(handler.name)) return;

        context.report({ node: handler, messageId: "asyncHandler" });
      },
    };
  },
};
