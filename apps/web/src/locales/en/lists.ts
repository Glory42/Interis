export const enLists = {
  addToList: {
    trigger: "Lists",
    title: "Add to list",
    loading: "Loading your lists",
    error: "Could not load lists.",
    empty: "No lists yet. Create one below.",
    titlePlaceholder: "List title...",
    create: "Create",
    cancel: "Cancel",
    newList: "New list",
  },
  toasts: {
    createError: "Couldn't create the list",
  },
} as const;

export type EnLists = typeof enLists;
