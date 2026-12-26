import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronRight } from "lucide-react";
import { dropdownItemClass } from "@/components/layout/navbar/navbar.constants";
import { useLocale } from "@/features/locale/useLocale";
import { PreferencesQuickControls } from "@/features/preferences/components/PreferencesQuickControls";
import { ThemeSwatch } from "@/features/preferences/components/ThemeSwatch";
import { getThemeById } from "@/features/theme/theme-registry";
import { useActiveThemeId } from "@/features/theme/useIsRedRoomTheme";
import { cn } from "@/lib/utils";

// Collapsed by default; expands to the scrollable quick picker so the profile
// menu stays short no matter how many themes or languages exist.
export const ProfilePreferencesMenu = () => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const panelId = useId();
  const locale = useLocale();
  const activeTheme = getThemeById(useActiveThemeId());

  return (
    <div>
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={() => setIsExpanded((open) => !open)}
        className={cn(dropdownItemClass, "gap-2")}
      >
        <span>{t("preferences.title")}</span>
        <span className="flex items-center gap-1.5">
          <ThemeSwatch theme={activeTheme} className="size-3" />
          <span className="font-mono text-[8.5px] tracking-[0.08em] text-[color:var(--faint)]">
            {locale.toUpperCase()}
          </span>
          <ChevronRight
            aria-hidden
            className={cn(
              "size-3 text-muted-foreground/60 transition-transform duration-200 ease-out motion-reduce:transition-none",
              isExpanded && "rotate-90",
            )}
          />
        </span>
      </button>

      <div
        id={panelId}
        aria-hidden={!isExpanded}
        inert={!isExpanded}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none",
          isExpanded ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="px-2.5 pt-1.5 pb-2">
            <PreferencesQuickControls showTitle={false} />
          </div>
        </div>
      </div>
    </div>
  );
};
