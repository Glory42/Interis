import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type SettingsSaveStatusProps = {
  error?: string | null;
  isSaving?: boolean;
  success?: string | null;
  hint?: string | null;
  className?: string;
};

// Shared status line beside every explicit Save changes button.
export const SettingsSaveStatus = ({
  error,
  isSaving = false,
  success,
  hint,
  className,
}: SettingsSaveStatusProps) => {
  const { t } = useTranslation();

  return (
    <div className={cn("min-h-5 text-xs", className)}>
      {error ? (
        <p role="alert" className="text-[color:var(--danger)]">
          {error}
        </p>
      ) : isSaving ? (
        <p className="text-muted-foreground">{t("settings.status.saving")}</p>
      ) : success ? (
        <p role="status" className="inline-flex items-center gap-1.5 text-primary">
          <Check aria-hidden className="size-3" />
          <span>{success}</span>
        </p>
      ) : hint ? (
        <p className="text-[11px] text-[color:var(--faint)]">{hint}</p>
      ) : null}
    </div>
  );
};
