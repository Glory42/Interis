import { useTranslation } from "react-i18next";
import { SettingsSectionHeader } from "@/features/settings/components/SettingsSectionHeader";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { LanguageSwitcher } from "@/features/locale/components/LanguageSwitcher";

export const SettingsLanguageSection = () => {
  const { t } = useTranslation();
  const { user } = useAuth();

  return (
    <section>
      <SettingsSectionHeader
        title={t("settings.language.title")}
        description={t("settings.language.description")}
      />
      <div className="flex flex-col gap-3 rounded-[4px] border border-[color:var(--line)] bg-[color-mix(in_srgb,var(--surface)_24%,transparent)] p-4">
        <LanguageSwitcher className="text-xs" />
        <p className="text-xs text-muted-foreground">
          {user ? t("settings.language.accountHint") : t("settings.language.guestHint")}
        </p>
      </div>
    </section>
  );
};
