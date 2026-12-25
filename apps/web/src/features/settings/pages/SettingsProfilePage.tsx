import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { SettingsSectionSkeleton } from "@/components/ui/PageSkeletons";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ProfileSettingsDraftProvider } from "@/features/settings/components/profile/ProfileSettingsDraftProvider";
import { SettingsSaveStatus } from "@/features/settings/components/SettingsSaveStatus";
import { SettingsFavoritesSection } from "@/features/settings/components/sections/SettingsFavoritesSection";
import { SettingsGenresSection } from "@/features/settings/components/sections/SettingsGenresSection";
import { SettingsProfileSection } from "@/features/settings/components/sections/SettingsProfileSection";
import { useProfileSettingsDraft } from "@/features/settings/hooks/useProfileSettingsDraft";
import type { MeProfile } from "@/types/api";

const ProfileSettingsEditor = ({ user }: { user: MeProfile }) => {
  const { t } = useTranslation();
  const draft = useProfileSettingsDraft(user);

  return (
    <ProfileSettingsDraftProvider value={draft}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void draft.saveChanges();
        }}
      >
        <h2 className="sr-only">{t("settings.profile.title")}</h2>
        <div className="grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
          <div className="min-w-0">
            <SettingsProfileSection />
          </div>
          <aside className="flex min-w-0 flex-col gap-8" aria-label={t("settings.profile.asideAria")}>
            <SettingsFavoritesSection />
            <SettingsGenresSection />
          </aside>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-[color:var(--line)] pt-5">
          <Button
            type="submit"
            size="md"
            disabled={!draft.isDirty || draft.isSaving}
          >
            {draft.isSaving
              ? t("settings.status.savingDots")
              : t("settings.actions.saveChanges")}
          </Button>
          <SettingsSaveStatus
            error={draft.saveError}
            isSaving={draft.isSaving}
            success={draft.saveSuccess}
            hint={draft.isDirty && !draft.isSaving ? t("settings.status.unsavedChanges") : null}
            className="min-w-0"
          />
        </div>
      </form>
    </ProfileSettingsDraftProvider>
  );
};

// Combined Profile tab: details on the left, Top 4 and genres on the right.
// One Save changes button commits every draft on this page together.
export const SettingsProfilePage = () => {
  const { t } = useTranslation();
  const { user, isUserLoading } = useAuth();

  if (isUserLoading || !user) {
    return <SettingsSectionSkeleton label={t("settings.profile.loading")} />;
  }

  return <ProfileSettingsEditor user={user} />;
};
