import { useTranslation } from "react-i18next";
import { LOCALES, type Locale } from "@interis/contracts";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type LanguageOptionListProps = {
  locale: Locale;
  isPending: boolean;
  onSelect: (locale: Locale) => void;
};

const OPTION_CLASS =
  "flex w-full items-center gap-2 rounded-md px-1.5 py-1.5 text-left transition-colors disabled:cursor-wait disabled:opacity-60";

// Scrolls when more languages are added, so the list never grows the menu without bound.
export const LanguageOptionList = ({
  locale,
  isPending,
  onSelect,
}: LanguageOptionListProps) => {
  const { t } = useTranslation();

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="font-mono text-[9px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          {t("preferences.language.heading")}
        </span>
        <span className="truncate font-mono text-[8.5px] tracking-[0.08em] text-[color:var(--faint)] uppercase">
          {isPending ? t("preferences.saving") : locale.toUpperCase()}
        </span>
      </div>

      <div
        role="group"
        aria-label={t("preferences.language.aria")}
        className="flex max-h-32 flex-col gap-0.5 overflow-y-auto pr-0.5 [overscroll-behavior:contain] [scrollbar-color:var(--line-strong)_transparent] [scrollbar-width:thin]"
      >
        {LOCALES.map((option) => {
          const isCurrent = option === locale;

          return (
            <button
              key={option}
              type="button"
              lang={option}
              aria-pressed={isCurrent}
              disabled={isPending}
              onClick={() => onSelect(option)}
              className={cn(
                OPTION_CLASS,
                isCurrent
                  ? "bg-secondary/65 text-foreground"
                  : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground",
              )}
            >
              <span
                aria-hidden
                className="w-5 shrink-0 font-mono text-[8px] tracking-[0.08em] text-[color:var(--faint)] uppercase"
              >
                {option.toUpperCase()}
              </span>
              <span className="min-w-0 flex-1 truncate font-mono text-[9.5px] font-semibold tracking-[0.08em] uppercase">
                {t(`preferences.language.options.${option}.name`)}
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
