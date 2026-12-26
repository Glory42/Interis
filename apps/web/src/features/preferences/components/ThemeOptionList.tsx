import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import type { ThemeDefinition } from "@/features/theme/theme-registry";
import { cn } from "@/lib/utils";
import { ThemeSwatch } from "./ThemeSwatch";

type ThemeOptionListProps = {
  themes: ThemeDefinition[];
  activeThemeId: string;
  activeThemeLabel: string;
  isPending: boolean;
  onSelect: (themeId: string) => void;
};

const OPTION_CLASS =
  "flex w-full items-center gap-2 rounded-md px-1.5 py-1.5 text-left transition-colors disabled:cursor-wait disabled:opacity-60";

// Scrolls once there are more themes than fit, so the picker scales to any registry size.
export const ThemeOptionList = ({
  themes,
  activeThemeId,
  activeThemeLabel,
  isPending,
  onSelect,
}: ThemeOptionListProps) => {
  const { t } = useTranslation();

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="font-mono text-[9px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          {t("preferences.theme.heading")}
        </span>
        <span className="truncate font-mono text-[8.5px] tracking-[0.08em] text-[color:var(--faint)] uppercase">
          {isPending ? t("preferences.saving") : activeThemeLabel}
        </span>
      </div>

      <div
        role="group"
        aria-label={t("preferences.theme.aria")}
        className="flex max-h-40 flex-col gap-0.5 overflow-y-auto pr-0.5 [overscroll-behavior:contain] [scrollbar-color:var(--line-strong)_transparent] [scrollbar-width:thin]"
      >
        {themes.map((theme) => {
          const isCurrent = theme.id === activeThemeId;

          return (
            <button
              key={theme.id}
              type="button"
              aria-label={theme.label}
              aria-pressed={isCurrent}
              disabled={isPending}
              onClick={() => onSelect(theme.id)}
              className={cn(
                OPTION_CLASS,
                isCurrent
                  ? "bg-secondary/65 text-foreground"
                  : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground",
              )}
            >
              <ThemeSwatch theme={theme} className="size-3.5" />
              <span className="min-w-0 flex-1 truncate font-mono text-[9.5px] font-semibold tracking-[0.08em] uppercase">
                {theme.label}
              </span>
              {isCurrent ? (
                <Check aria-hidden className="size-3 shrink-0 text-primary" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
};
