import { useTranslation } from "react-i18next";
import type { TranslationKey } from "@/features/locale/i18n";
import { localizedApiErrorMessage } from "@/lib/api-error-message";
import type { ErrorComponentProps } from "@tanstack/react-router";

type RouteErrorBoundaryProps = ErrorComponentProps & {
  title?: string;
  titleKey?: TranslationKey;
};

export const RouteErrorBoundary = ({
  error,
  reset,
  title,
  titleKey,
}: RouteErrorBoundaryProps) => {
  const { t } = useTranslation();
  const message =
    localizedApiErrorMessage(error) ??
    (error instanceof Error ? error.message : t("common.routeError.unexpected"));
  const heading = titleKey ? t(titleKey) : (title ?? t("common.routeError.title"));

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-4xl items-center justify-center px-4 py-10">
      <div className="w-full border border-border/70 bg-card/40 p-6">
        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          {t("common.routeError.kicker")}
        </p>
        <h1 className="mb-2 text-xl font-semibold text-foreground">{heading}</h1>
        <p className="mb-5 text-sm text-muted-foreground">{message}</p>
        <button
          type="button"
          onClick={() => {
            reset();
          }}
          className="rounded-full border border-border/70 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-foreground transition-colors hover:bg-secondary/40"
        >
          {t("common.routeError.retry")}
        </button>
      </div>
    </div>
  );
};
