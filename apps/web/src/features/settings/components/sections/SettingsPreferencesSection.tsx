import { useTranslation } from "react-i18next";
import { Languages, Palette } from "lucide-react";
import { LOCALES } from "@interis/contracts";
import { SettingsSectionSkeleton } from "@/components/ui/PageSkeletons";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLocaleSwitcher } from "@/features/locale/hooks/useLocaleSwitcher";
import { SettingsSectionHeader } from "@/features/settings/components/SettingsSectionHeader";
import { LanguageOptionCard } from "@/features/settings/components/preferences/LanguageOptionCard";
import { ThemePreviewCard } from "@/features/settings/components/preferences/ThemePreviewCard";
import { useSecretThemeUnlocked } from "@/features/theme/secret-theme";
import { useThemeSwitcher } from "@/features/theme/hooks/useThemeSwitcher";
import {
  getDefaultThemeId,
  getThemeById,
  listThemes,
} from "@/features/theme/theme-registry";

const SUBHEADING =
  "inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.09em] text-foreground uppercase";
const SUBHEADING_ICON = "size-3 text-primary opacity-80";
const META =
  "truncate font-mono text-[9px] tracking-[0.06em] text-muted-foreground uppercase";

// One page for both preferences; every click saves instantly (no Save button).
export const SettingsPreferencesSection = () => {
  const { t } = useTranslation();
  const { user, isUserLoading } = useAuth();
  const { themeId, changeTheme, isPending: isThemePending } = useThemeSwitcher();
  const { locale, changeLocale, isPending: isLocalePending } = useLocaleSwitcher();
  const secretThemeUnlocked = useSecretThemeUnlocked();

  if (isUserLoading || !user) {
    return <SettingsSectionSkeleton label={t("preferences.loading")} />;
  }

  const themes = listThemes(secretThemeUnlocked);
  const defaultThemeId = getDefaultThemeId();

  return (
    <section>
      <SettingsSectionHeader
        title={t("preferences.title")}
        description={t("preferences.description")}
      />

      <div className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <section aria-labelledby="preferences-theme-heading" className="min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <h3 id="preferences-theme-heading" className={SUBHEADING}>
              <Palette aria-hidden className={SUBHEADING_ICON} />
              {t("preferences.theme.heading")}
            </h3>
            <span className={META}>
              {isThemePending ? t("preferences.saving") : getThemeById(themeId).label}
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3.5">
            {themes.map((theme) => (
              <ThemePreviewCard
                key={theme.id}
                theme={theme}
                isCurrent={theme.id === themeId}
                isDefault={theme.id === defaultThemeId}
                disabled={isThemePending}
                onSelect={() => {
                  void changeTheme(theme.id);
                }}
              />
            ))}
          </div>
        </section>

        <section aria-labelledby="preferences-language-heading" className="min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <h3 id="preferences-language-heading" className={SUBHEADING}>
              <Languages aria-hidden className={SUBHEADING_ICON} />
              {t("preferences.language.heading")}
            </h3>
            <span className={META}>
              {isLocalePending ? t("preferences.saving") : locale.toUpperCase()}
            </span>
          </div>

          <div className="mt-3.5 flex max-h-72 flex-col gap-2.5 overflow-y-auto pr-1 [overscroll-behavior:contain] [scrollbar-color:var(--line-strong)_transparent] [scrollbar-width:thin]">
            {LOCALES.map((option) => (
              <LanguageOptionCard
                key={option}
                locale={option}
                name={t(`preferences.language.options.${option}.name`)}
                tagline={t(`preferences.language.options.${option}.tagline`)}
                isCurrent={locale === option}
                disabled={isLocalePending}
                onSelect={() => {
                  void changeLocale(option);
                }}
              />
            ))}
          </div>

          <p className="mt-3.5 border-t border-[color:var(--line)] pt-3 text-[11px] leading-[1.5] text-muted-foreground">
            {t("preferences.language.accountHint")}
          </p>
        </section>
      </div>
    </section>
  );
};
