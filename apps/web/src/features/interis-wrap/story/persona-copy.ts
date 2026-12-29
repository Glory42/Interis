import {
  personaCopyForLocale,
  type LocalizedPersonaCopy,
  type PersonaCopySource,
} from "@interis/core";
import { getActiveLocale } from "@/features/locale/locale-store";

export type { LocalizedPersonaCopy, PersonaCopySource };

// Persona names, taglines, descriptions and trait rules live in @interis/core
// so the story slides and share cards render the same localized copy.
export const localizedPersona = (source: PersonaCopySource): LocalizedPersonaCopy =>
  personaCopyForLocale(source, getActiveLocale());
