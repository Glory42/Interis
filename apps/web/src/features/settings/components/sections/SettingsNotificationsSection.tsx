import { SettingsSectionSkeleton } from "@/components/ui/PageSkeletons";
import { PushDeviceToggle } from "@/features/push/components/PushDeviceToggle";
import { PushPreferencesList } from "@/features/push/components/PushPreferencesList";
import { usePushConfig } from "@/features/push/hooks/usePush";

export const SettingsNotificationsSection = () => {
  const configQuery = usePushConfig();
  const config = configQuery.data;

  return (
    <section>
      <h2 className="font-display text-[26px] leading-[1.1] font-bold">Notifications</h2>
      <p className="mt-1.5 max-w-[560px] text-[12.5px] leading-[1.55] text-muted-foreground">
        The bell always shows every notification. Push also sends them to your devices, even with Interis closed.
      </p>

      <div className="mt-6 max-w-[640px] space-y-8">
        {configQuery.isPending ? (
          <SettingsSectionSkeleton label="Loading notification settings" />
        ) : config?.enabled && config.publicKey ? (
          <>
            <PushDeviceToggle publicKey={config.publicKey} />
            <PushPreferencesList />
          </>
        ) : (
          <p className="text-xs text-muted-foreground">Push notifications aren't available right now.</p>
        )}
      </div>
    </section>
  );
};
