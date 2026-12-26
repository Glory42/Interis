import { useTranslation } from "react-i18next";
import { SettingsSectionSkeleton } from "@/components/ui/PageSkeletons";
import { PushDeviceToggle } from "@/features/push/components/PushDeviceToggle";
import { PushPreferencesList } from "@/features/push/components/PushPreferencesList";
import { usePushConfig } from "@/features/push/hooks/usePush";

export const SettingsNotificationsSection = () => {
  const { t } = useTranslation();
  const configQuery = usePushConfig();
  const config = configQuery.data;

  return (
    <section>
      <h2 className="font-display text-[26px] leading-[1.1] font-bold">{t("settings.notifications.title")}</h2>
      <p className="mt-1.5 max-w-[560px] text-[12.5px] leading-[1.55] text-muted-foreground">
        {t("settings.notifications.description")}
      </p>

      <div className="mt-6 max-w-[640px] space-y-8">
        {configQuery.isPending ? (
          <SettingsSectionSkeleton label={t("settings.notifications.loading")} />
        ) : config?.enabled && config.publicKey ? (
          <>
            <PushDeviceToggle publicKey={config.publicKey} />
            <PushPreferencesList />
          </>
        ) : (
          <p className="text-xs text-muted-foreground">{t("settings.notifications.unavailable")}</p>
        )}
      </div>
    </section>
  );
};
