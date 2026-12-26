import { useTranslation } from "react-i18next";
import { Switch } from "@/components/ui/switch";
import { useDisablePush, useEnablePush, usePushDevice } from "@/features/push/hooks/usePush";
import { PushPermissionError, type PushDeviceState } from "@/features/push/push-device";
import type { TranslationKey } from "@/features/locale/i18n";

const NOTE_KEY_BY_KIND: Partial<Record<PushDeviceState["kind"], TranslationKey>> = {
  unsupported: "push.device.notes.unsupported",
  "needs-install": "push.device.notes.needsInstall",
  blocked: "push.device.notes.blocked",
};

export const PushDeviceToggle = ({ publicKey }: { publicKey: string }) => {
  const { t } = useTranslation();
  const deviceQuery = usePushDevice(true);
  const enableMutation = useEnablePush();
  const disableMutation = useDisablePush();
  const state = deviceQuery.data;
  const noteKey = state ? NOTE_KEY_BY_KIND[state.kind] : undefined;
  const isPending = enableMutation.isPending || disableMutation.isPending;
  const error = enableMutation.error ?? disableMutation.error;
  const errorMessage = (cause: unknown): string => {
    if (cause instanceof PushPermissionError) {
      return cause.permission === "denied"
        ? t("push.device.errors.blocked")
        : t("push.device.errors.dismissed");
    }
    return t("push.device.errors.generic");
  };

  if (!state) {
    return <p className="body-s text-muted-foreground">{t("push.device.checking")}</p>;
  }

  return (
    <div className="space-y-1.5">
      {noteKey ? (
        <>
          <p className="body text-foreground">{t("push.device.label")}</p>
          <p className="body-s text-muted-foreground">{t(noteKey)}</p>
        </>
      ) : (
        <>
          <Switch
            label={t("push.device.label")}
            checked={state.kind === "on"}
            disabled={isPending}
            onCheckedChange={(checked) => {
              enableMutation.reset();
              disableMutation.reset();
              if (checked) enableMutation.mutate(publicKey);
              else disableMutation.mutate();
            }}
          />
          <p className="body-s text-muted-foreground">
            {state.kind === "on" ? t("push.device.onNote") : t("push.device.offNote")}
          </p>
        </>
      )}
      {error && !noteKey ? (
        <p role="alert" className="body-s text-[color:var(--danger)]">
          {errorMessage(error)}
        </p>
      ) : null}
    </div>
  );
};
