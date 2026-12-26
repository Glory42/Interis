import { Film, Shuffle, Tv, type LucideIcon } from "lucide-react";
import type { TranslationKey } from "@/features/locale/i18n";

type ListKindMeta = {
  labelKey: TranslationKey;
  Icon: LucideIcon;
  color: string;
};

// One mapping for the List kind label key/icon/color across profile, likes and feed.
export const listKindMeta = (derivedType: string | null): ListKindMeta | null => {
  if (derivedType === "movie") {
    return { labelKey: "lists.kind.film", Icon: Film, color: "text-[color:var(--film)]" };
  }
  if (derivedType === "serial") {
    return { labelKey: "lists.kind.tv", Icon: Tv, color: "text-[color:var(--series)]" };
  }
  if (derivedType === "mixed") {
    return { labelKey: "lists.kind.mixed", Icon: Shuffle, color: "text-muted-foreground" };
  }
  return null;
};
