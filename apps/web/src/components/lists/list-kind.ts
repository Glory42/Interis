import { Film, Shuffle, Tv, type LucideIcon } from "lucide-react";

type ListKindMeta = {
  label: "Film" | "TV" | "Mixed";
  Icon: LucideIcon;
  color: string;
};

// One mapping for the List kind label/icon/color across profile, likes and feed.
export const listKindMeta = (derivedType: string | null): ListKindMeta | null => {
  if (derivedType === "movie") {
    return { label: "Film", Icon: Film, color: "text-[color:var(--film)]" };
  }
  if (derivedType === "serial") {
    return { label: "TV", Icon: Tv, color: "text-[color:var(--series)]" };
  }
  if (derivedType === "mixed") {
    return { label: "Mixed", Icon: Shuffle, color: "text-muted-foreground" };
  }
  return null;
};
