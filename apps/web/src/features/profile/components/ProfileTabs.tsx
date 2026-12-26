import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import {
  BarChart3,
  Bookmark,
  CalendarDays,
  Heart,
  List,
  PlayCircle,
  Star,
  User,
} from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import type { TranslationKey } from "@/features/locale/i18n";
import { useLocale } from "@/features/locale/useLocale";

export type ProfileTab =
  | "overview"
  | "diary"
  | "watching"
  | "watchlist"
  | "liked"
  | "reviews"
  | "lists"
  | "stats";

type ProfileTabsProps = {
  username: string;
  activeTab: ProfileTab;
  // Stats stay hidden from visitors until the profile has enough logs.
  hideStats?: boolean;
};

const tabClass =
  "relative z-10 flex items-center gap-2 whitespace-nowrap px-4 py-3 text-sm transition-colors";

const tabItems: Array<{
  id: ProfileTab;
  labelKey: TranslationKey;
  to:
    | "/profile/$username"
    | "/profile/$username/diary"
    | "/profile/$username/watching"
    | "/profile/$username/reviews"
    | "/profile/$username/lists"
    | "/profile/$username/liked"
    | "/profile/$username/watchlist"
    | "/profile/$username/stats";
  icon: typeof User;
}> = [
  { id: "overview", labelKey: "profile.tabs.overview", to: "/profile/$username", icon: User },
  { id: "diary", labelKey: "profile.tabs.diary", to: "/profile/$username/diary", icon: CalendarDays },
  { id: "watching", labelKey: "profile.tabs.watching", to: "/profile/$username/watching", icon: PlayCircle },
  { id: "reviews", labelKey: "profile.tabs.reviews", to: "/profile/$username/reviews", icon: Star },
  { id: "liked", labelKey: "profile.tabs.liked", to: "/profile/$username/liked", icon: Heart },
  { id: "watchlist", labelKey: "profile.tabs.watchlist", to: "/profile/$username/watchlist", icon: Bookmark },
  { id: "lists", labelKey: "profile.tabs.lists", to: "/profile/$username/lists", icon: List },
  { id: "stats", labelKey: "profile.tabs.stats", to: "/profile/$username/stats", icon: BarChart3 },
];

type IndicatorRect = { left: number; width: number };

export const ProfileTabs = ({ username, activeTab, hideStats = false }: ProfileTabsProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const tabRefs = useRef<Partial<Record<ProfileTab, HTMLAnchorElement>>>({});
  const [indicator, setIndicator] = useState<IndicatorRect | null>(null);

  useLayoutEffect(() => {
    const activeElement = tabRefs.current[activeTab];
    if (activeElement) {
      setIndicator({ left: activeElement.offsetLeft, width: activeElement.offsetWidth });
      // Phones scroll the tab row; keep the current tab in sight.
      activeElement.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    }
  }, [activeTab, locale]);

  return (
    <nav
      className="relative flex gap-0 overflow-x-auto border-b border-[color:var(--line)] [scrollbar-width:none]"
      aria-label={t("profile.tabs.aria")}
    >
      {indicator ? (
        <div
          className="absolute bottom-0 h-0.5 transition-[transform,width] duration-300 ease-in-out"
          style={{
            transform: `translateX(${indicator.left}px)`,
            width: indicator.width,
            background: "var(--shell-accent)",
          }}
        />
      ) : null}

      {tabItems.filter((tab) => !(hideStats && tab.id === "stats")).map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        const label = t(tab.labelKey);

        return (
          <Link
            key={tab.id}
            ref={(el) => {
              if (el) {
                tabRefs.current[tab.id] = el;
              }
            }}
            to={tab.to}
            params={{ username }}
            className={tabClass}
            style={{ color: isActive ? "var(--shell-accent)" : "var(--shell-muted)" }}
            resetScroll={false}
            aria-label={label}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
