import { translate, type TranslationKey } from "@/features/locale/i18n";
import type { ScopedTarget } from "./types";

export const MIN_QUERY_LENGTH = 2;
export const MAX_RESULTS_PER_SECTION = 6;

export const SECTION_LABEL_KEYS = {
  movie: "search.sections.movie",
  serials: "search.sections.serials",
  users: "search.sections.users",
} as const satisfies Record<ScopedTarget, TranslationKey>;

export const getSectionLabel = (target: ScopedTarget): string =>
  translate(SECTION_LABEL_KEYS[target]);

export type SearchScope = "everything" | ScopedTarget;

// Words for the scope sentence ("in everything ▾"); ⌘1–3 pick films, TV, members.
export const getScopeOptions = () =>
  [
    {
      value: "everything",
      word: translate("search.scope.everythingWord"),
      label: translate("search.scope.everythingLabel"),
    },
    {
      value: "movie",
      word: translate("search.scope.filmsWord"),
      label: translate("search.scope.filmsLabel"),
      hint: "⌘1",
    },
    {
      value: "serials",
      word: translate("search.scope.tvWord"),
      label: translate("search.scope.tvLabel"),
      hint: "⌘2",
    },
    {
      value: "users",
      word: translate("search.scope.membersWord"),
      label: translate("search.scope.membersLabel"),
      hint: "⌘3",
    },
  ] as const;
