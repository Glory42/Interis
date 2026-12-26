import { memo, useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { AccountSession } from "@/features/settings/api";
import {
  useAccountSessions,
  useRevokeAccountSession,
  useRevokeOtherAccountSessions,
} from "@/features/settings/hooks/useAccountSessions";
import { localizedApiErrorMessage } from "@/lib/api-error-message";
import { formatNumber } from "@/lib/format-locale";
import { formatDateLabel, formatRelativeTime } from "@/lib/time";

const errorOf = (error: unknown, fallback: string) =>
  localizedApiErrorMessage(error) ?? fallback;

type SessionRowProps = {
  session: AccountSession;
  isRevoking: boolean;
  onRevoke: (sessionId: string) => void;
};

const SessionRow = memo(({ session, isRevoking, onRevoke }: SessionRowProps) => {
  const { t } = useTranslation();
  const lastActive = session.isCurrent
    ? t("settings.account.sessions.activeNow")
    : t("settings.account.sessions.activeAgo", {
        time: formatRelativeTime(session.lastActiveAt, { maxUnit: "year" }),
      });
  const meta = [
    session.ipAddressMasked,
    lastActive,
    t("settings.account.sessions.signedInAt", {
      date: formatDateLabel(session.createdAt),
    }),
  ].filter(Boolean).join(" · ");

  return (
    <li className="flex items-center gap-3 border-b border-[color:var(--line)] py-3">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-[13px] text-foreground">
          <span className="truncate">{session.deviceLabel}</span>
          {session.isCurrent ? (
            <span className="rounded-[2px] border border-primary/60 px-1.5 py-px font-mono text-[9px] tracking-[0.08em] uppercase text-primary">
              {t("settings.account.sessions.thisDevice")}
            </span>
          ) : null}
        </p>
        <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">{meta}</p>
      </div>
      {session.isCurrent ? null : (
        <Button
          variant="outline"
          size="sm"
          loading={isRevoking}
          disabled={isRevoking}
          onClick={() => onRevoke(session.id)}
          aria-label={t("settings.account.sessions.signOutAria", { device: session.deviceLabel })}
        >
          {t("settings.account.sessions.signOut")}
        </Button>
      )}
    </li>
  );
});
SessionRow.displayName = "SessionRow";

// Where the account is signed in; ending this device's session stays with the normal sign-out.
export const SettingsSessionsSection = () => {
  const { t } = useTranslation();
  const sessionsQuery = useAccountSessions();
  const revokeMutation = useRevokeAccountSession();
  const revokeOthersMutation = useRevokeOtherAccountSessions();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const sessions = sessionsQuery.data?.sessions ?? [];
  const hasOtherSessions = sessions.some((session) => !session.isCurrent);

  const { mutate: revokeSession } = revokeMutation;
  // Stable so the memoized rows don't all re-render while one is revoking.
  const revokeOne = useCallback(
    (sessionId: string) => {
      setNotice(null);
      revokeSession(sessionId, { onSuccess: () => setNotice(t("settings.account.sessions.revokedDevice")) });
    },
    [revokeSession, t],
  );

  const revokeOthers = (password?: string) => {
    if (!password) return;
    revokeOthersMutation.mutate(password, {
      onSuccess: ({ revokedCount }) => {
        setIsConfirmOpen(false);
        setNotice(
          revokedCount === 1
            ? t("settings.account.sessions.revokedOtherOne")
            : t("settings.account.sessions.revokedOtherMany", {
                formatted: formatNumber(revokedCount),
              }),
        );
      },
    });
  };

  const closeConfirm = () => {
    setIsConfirmOpen(false);
    revokeOthersMutation.reset();
  };

  return (
    <section aria-labelledby="settings-sessions-title" className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="settings-sessions-title" className="font-display text-[22px] leading-none font-bold text-foreground">
          {t("settings.account.sessions.heading")}
        </h2>
        {hasOtherSessions ? (
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              setNotice(null);
              setIsConfirmOpen(true);
            }}
          >
            {t("settings.account.sessions.signOutAllOthers")}
          </Button>
        ) : null}
      </div>

      {sessionsQuery.isPending ? (
        <p className="mt-3 text-xs text-muted-foreground">
          {t("settings.account.sessions.loading")}
        </p>
      ) : sessionsQuery.isError ? (
        <p role="alert" className="mt-3 text-xs text-[color:var(--danger)]">
          {t("settings.account.sessions.loadError")}
        </p>
      ) : (
        <ul className="mt-3 border-t border-[color:var(--line)]">
          {sessions.map((session) => (
            <SessionRow
              key={session.id}
              session={session}
              isRevoking={revokeMutation.isPending && revokeMutation.variables === session.id}
              onRevoke={revokeOne}
            />
          ))}
        </ul>
      )}

      {sessionsQuery.data?.hasMore ? (
        <p className="mt-2 text-xs text-muted-foreground">
          {t("settings.account.sessions.showingRecent")}
        </p>
      ) : null}
      {revokeMutation.isError ? (
        <p role="alert" className="mt-3 text-xs text-[color:var(--danger)]">
          {errorOf(revokeMutation.error, t("settings.account.sessions.revokeError"))}
        </p>
      ) : null}
      {notice ? <p className="mt-3 text-xs text-primary">{notice}</p> : null}

      <ConfirmDialog
        isOpen={isConfirmOpen}
        context={t("settings.account.sessions.confirm.context")}
        title={t("settings.account.sessions.confirm.title")}
        description={t("settings.account.sessions.confirm.description")}
        confirmLabel={t("settings.account.sessions.confirm.confirm")}
        isDestructive
        requirePassword
        isConfirming={revokeOthersMutation.isPending}
        error={
          revokeOthersMutation.isError
            ? errorOf(revokeOthersMutation.error, t("settings.account.sessions.revokeOthersError"))
            : null
        }
        onConfirm={revokeOthers}
        onClose={closeConfirm}
      />
    </section>
  );
};
