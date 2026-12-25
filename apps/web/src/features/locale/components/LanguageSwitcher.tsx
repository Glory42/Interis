import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { LOCALES } from "@interis/contracts";
import { useLocaleSwitcher } from "@/features/locale/hooks/useLocaleSwitcher";
import { cn } from "@/lib/utils";

type LanguageSwitcherProps = {
  className?: string;
};

// EN | TR: two accessible toggle buttons; active state is exposed via aria-pressed.
export const LanguageSwitcher = ({ className }: LanguageSwitcherProps) => {
  const { t } = useTranslation();
  const { locale, changeLocale, isPending } = useLocaleSwitcher();

  return (
    <div
      role="group"
      aria-label={t("common.locale.switcherLabel")}
      className={cn(
        "inline-flex items-center gap-1 font-mono text-[10px] font-semibold tracking-[0.08em] text-muted-foreground",
        className,
      )}
    >
      {LOCALES.map((option, index) => {
        const isActive = locale === option;
        const languageName =
          option === "tr"
            ? t("common.locale.turkish")
            : t("common.locale.english");

        return (
          <Fragment key={option}>
            {index > 0 ? (
              <span aria-hidden className="text-muted-foreground/40">
                |
              </span>
            ) : null}
            <button
              type="button"
              title={languageName}
              aria-pressed={isActive}
              disabled={isPending}
              onClick={() => {
                void changeLocale(option);
              }}
              className={cn(
                "rounded-sm px-1 py-0.5 uppercase transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50",
                isActive ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {option.toUpperCase()}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
};
