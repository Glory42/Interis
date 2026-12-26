import { useTranslation } from "react-i18next";
import { useLocaleSwitcher } from "@/features/locale/hooks/useLocaleSwitcher";
import { useThemeSwitcher } from "@/features/theme/hooks/useThemeSwitcher";
import { useSecretThemeUnlocked } from "@/features/theme/secret-theme";
import { getThemeById, listThemes } from "@/features/theme/theme-registry";
import { cn } from "@/lib/utils";
import { LanguageOptionList } from "./LanguageOptionList";
import { ThemeOptionList } from "./ThemeOptionList";

type PreferencesQuickControlsProps = {
  className?: string;
  showTitle?: boolean;
};

// Compact theme + language picker shared by the profile dropdown and the guest popover.
export const PreferencesQuickControls = ({
  className,
  showTitle = true,
}: PreferencesQuickControlsProps) => {
  const { t } = useTranslation();
  const { themeId, changeTheme, isPending: isThemePending } = useThemeSwitcher();
  const { locale, changeLocale, isPending: isLocalePending } = useLocaleSwitcher();
  const secretThemeUnlocked = useSecretThemeUnlocked();
  const themes = listThemes(secretThemeUnlocked);

  return (
    <section
      aria-label={t("preferences.title")}
      className={cn("flex flex-col gap-3", className)}
    >
      {showTitle ? (
        <p className="font-mono text-[9px] font-semibold tracking-[0.12em] text-foreground uppercase">
          {t("preferences.title")}
        </p>
      ) : null}

      <ThemeOptionList
        themes={themes}
        activeThemeId={themeId}
        activeThemeLabel={getThemeById(themeId).label}
        isPending={isThemePending}
        onSelect={(nextThemeId) => {
          void changeTheme(nextThemeId);
        }}
      />

      <div className="border-t border-border/40 pt-3">
        <LanguageOptionList
          locale={locale}
          isPending={isLocalePending}
          onSelect={(nextLocale) => {
            void changeLocale(nextLocale);
          }}
        />
      </div>
    </section>
  );
};
