import {
  Film,
  Rss,
  Tv,
  type LucideIcon,
} from "lucide-react";

export type PrimaryNavItem = {
  to: "/" | "/movies" | "/serials";
  labelKey: "nav.links.feed" | "nav.links.films" | "nav.links.tv";
  icon: LucideIcon;
  exact?: boolean;
  activeColor?: string;
};

export const primaryNavItems: PrimaryNavItem[] = [
  {
    to: "/",
    labelKey: "nav.links.feed",
    icon: Rss,
    exact: true,
    activeColor: "var(--fg)",
  },
  {
    to: "/movies",
    labelKey: "nav.links.films",
    icon: Film,
    activeColor: "var(--film)",
  },
  {
    to: "/serials",
    labelKey: "nav.links.tv",
    icon: Tv,
    activeColor: "var(--series)",
  },
];

export const navLinkActiveOptions = {
  includeSearch: false,
} as const;

export const dropdownItemClass =
  "flex w-full items-center rounded-lg px-2.5 py-2 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:bg-secondary/65 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60";
