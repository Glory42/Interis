import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

type PostActivityDialogHeaderProps = {
  dialogTitle: string;
  onClose: () => void;
};

export const PostActivityDialogHeader = ({
  dialogTitle,
  onClose,
}: PostActivityDialogHeaderProps) => {
  const { t } = useTranslation();
  return (
    <div className="flex items-start justify-between border-b border-border/70 px-4 py-3">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          {t("feed.postDialog.kicker")}
        </p>
        <p className="font-mono text-xs text-foreground">{dialogTitle}</p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label={t("feed.postDialog.closeAria")}
        className="inline-flex h-7 w-7 items-center justify-center border border-border/70 text-muted-foreground transition-colors hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
