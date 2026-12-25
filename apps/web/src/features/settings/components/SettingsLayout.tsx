import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, useMatchRoute } from "@tanstack/react-router";
import {
  Bell,
  Download,
  EyeOff,
  Languages,
  LogOut,
  Palette,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getThemeById } from "@/features/theme/theme-registry";
import { cn } from "@/lib/utils";

type SettingsLayoutProps = {
  children: ReactNode;
};

const tabs = [
  { id: "profile", labelKey: "settings.tabs.profile", to: "/settings/profile", icon: User },
  { id: "theme", labelKey: "settings.tabs.theme", to: "/settings/theme", icon: Palette },
  { id: "language", labelKey: "settings.tabs.language", to: "/settings/language", icon: Languages },
  { id: "auth", labelKey: "settings.tabs.auth", to: "/settings/auth", icon: Shield },
  { id: "blocked", labelKey: "settings.tabs.blocked", to: "/settings/blocked", icon: EyeOff },
  { id: "data", labelKey: "settings.tabs.data", to: "/settings/data", icon: Download },
  { id: "notifications", labelKey: "settings.tabs.notifications", to: "/settings/notifications", icon: Bell },
] as const;

type SettingsTabId = (typeof tabs)[number]["id"];

type IndicatorRect = { left: number; width: number };

// Clean full-page settings: Account Settings header, text tabs with the profile-tab sliding
// underline, and the active section rendered below. The same tabs scroll on phones.
export const SettingsLayout = ({ children }: SettingsLayoutProps) => {
  const { t } = useTranslation();
  const { user, logout, isLogoutPending } = useAuth();
  const matchRoute = useMatchRoute();
  const tabRefs = useRef<Partial<Record<SettingsTabId, HTMLAnchorElement | null>>>({});
  const [indicator, setIndicator] = useState<IndicatorRect | null>(null);

  const activeTab = tabs.find((tab) => Boolean(matchRoute({ to: tab.to })));
  const isDeletePage = Boolean(matchRoute({ to: "/settings/delete-account" }));

  useLayoutEffect(() => {
    const measure = () => {
      const activeId = activeTab?.id;
      const activeElement = activeId ? tabRefs.current[activeId] : null;
      setIndicator(
        activeElement
          ? { left: activeElement.offsetLeft, width: activeElement.offsetWidth }
          : null,
      );
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [activeTab?.id]);

  const username = user?.username ?? "";
  const themeLabel = user ? getThemeById(user.themeId).label : "";
  const initial = username.slice(0, 1).toUpperCase() || "U";

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 pt-10 pb-28 sm:px-7">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3.5 sm:mb-6">
        <h1 className="font-display text-[clamp(32px,4vw,40px)] leading-none font-bold tracking-[-0.015em]">
          {t("settings.headerTitle")}
        </h1>
        <div className="flex items-center gap-2.5 pb-0.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full border border-primary/40 bg-primary/10 font-display text-[15px] leading-none font-bold text-primary">
            {initial}
          </span>
          <span className="font-mono text-[9px] tracking-[0.06em] text-muted-foreground uppercase">
            {t("settings.accountLine", {
              username,
              theme: themeLabel ? ` · ${themeLabel}` : "",
            })}
          </span>
          <button
            type="button"
            disabled={isLogoutPending}
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
          >
            <LogOut aria-hidden className="size-3.5" />
            {t("settings.signOut")}
          </button>
        </div>
      </header>

      <nav
        aria-label={t("settings.sectionsAria")}
        className="relative mb-7 flex items-center gap-5 overflow-x-auto border-b border-[color:var(--line-strong)] [scrollbar-width:none] sm:gap-[25px] [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab?.id === tab.id;

          return (
            <Link
              key={tab.id}
              ref={(element) => {
                tabRefs.current[tab.id] = element;
              }}
              to={tab.to}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative z-10 inline-flex shrink-0 items-center gap-1.5 pb-2.5 font-mono text-[9px] font-semibold tracking-[0.09em] uppercase whitespace-nowrap transition-colors sm:text-[10px]",
                isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon
                aria-hidden
                className={cn(
                  "size-3",
                  isActive ? "text-primary" : "text-[color:var(--faint)]",
                )}
              />
              <span>{t(tab.labelKey)}</span>
            </Link>
          );
        })}

        <Link
          to="/settings/delete-account"
          aria-current={isDeletePage ? "page" : undefined}
          className={cn(
            "ml-auto inline-flex shrink-0 items-center gap-1.5 pb-2.5 font-mono text-[9px] font-semibold tracking-[0.09em] uppercase whitespace-nowrap transition-colors sm:text-[10px]",
            isDeletePage ? "text-destructive" : "text-[color:var(--faint)] hover:text-destructive",
          )}
        >
          <Trash2 aria-hidden className="size-3" />
          <span>{t("settings.tabs.deleteAccount")}</span>
        </Link>

        {indicator ? (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-0 h-0.5 bg-primary transition-[transform,width] duration-300 ease-in-out"
            style={{
              transform: `translateX(${indicator.left}px)`,
              width: indicator.width,
            }}
          />
        ) : null}
      </nav>

      <div>{children}</div>
    </div>
  );
};
