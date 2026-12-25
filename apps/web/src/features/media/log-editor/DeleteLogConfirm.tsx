import { useTranslation } from "react-i18next";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { ExistingLogSubject } from "@/features/media/log-editor/log-subject";
import { useDeleteLog } from "@/features/media/log-editor/use-log-mutations";
import { localizedApiErrorMessage } from "@/lib/api-error-message";

type DeleteLogConfirmProps = {
  subject: ExistingLogSubject;
  onClose: () => void;
  onDeleted: () => void;
};

// Asks before a log goes; its Review stays on the profile, unattached.
export const DeleteLogConfirm = ({ subject, onClose, onDeleted }: DeleteLogConfirmProps) => {
  const { t } = useTranslation();
  const [unwatch, setUnwatch] = useState(false);
  const deleteLog = useDeleteLog();

  const handleConfirm = () => {
    deleteLog.mutate({ log: subject, unwatch }, { onSuccess: onDeleted });
  };

  return (
    <ConfirmDialog
      isOpen
      title={t("mediaLogEditor.deleteConfirm.title")}
      context={t("media.confirm")}
      description={
        subject.review
          ? t("mediaLogEditor.deleteConfirm.descriptionWithReview")
          : t("mediaLogEditor.deleteConfirm.descriptionPlain")
      }
      confirmLabel={t("mediaLogEditor.deleteConfirm.confirm")}
      cancelLabel={t("media.cancel")}
      isDestructive
      isConfirming={deleteLog.isPending}
      onConfirm={handleConfirm}
      onClose={onClose}
      error={
        deleteLog.isError
          ? localizedApiErrorMessage(deleteLog.error) ??
            t("mediaLogEditor.deleteConfirm.error")
          : null
      }
    >
      <label className="mt-3 flex cursor-pointer items-start gap-2.5">
        <input
          type="checkbox"
          checked={unwatch}
          onChange={(event) => setUnwatch(event.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 border-border bg-input accent-primary"
        />
        <span className="text-sm text-foreground">
          {subject.kind === "film"
            ? t("mediaLogEditor.deleteConfirm.alsoUnwatchFilm")
            : t("mediaLogEditor.deleteConfirm.alsoUnwatchSeries")}
          <span className="block text-xs text-muted-foreground">
            {t("mediaLogEditor.deleteConfirm.unwatchHint")}
          </span>
        </span>
      </label>
    </ConfirmDialog>
  );
};
