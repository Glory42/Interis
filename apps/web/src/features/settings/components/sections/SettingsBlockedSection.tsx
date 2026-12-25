import { LineRowsSkeleton, LoadingRegion } from "@/components/ui/PageSkeletons";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { formatNumber } from "@/lib/format-locale";
import { Link } from "@tanstack/react-router";
import { SentenceSelect } from "@/components/ui/SentenceSelect";
import { UserAvatar } from "@/components/ui/UserAvatar";
import type { ModeratedUser } from "@/features/moderation/api";
import {
  useBlockedUsers,
  useMutedUsers,
  useUnblockUser,
  useUnmuteUser,
} from "@/features/moderation/hooks/useModeration";
import { formatDateValue } from "@/lib/format-locale";

const UnblockButton = ({ username }: { username: string }) => {
  const { t } = useTranslation();
  const unblockMutation = useUnblockUser(username);

  return (
    <button
      type="button"
      disabled={unblockMutation.isPending}
      onClick={() => unblockMutation.mutate()}
      className="shrink-0 rounded-[3px] border border-[color:var(--line-strong)] px-2.5 py-1 text-xs text-foreground transition-colors hover:bg-foreground/5 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {unblockMutation.isPending
        ? t("settings.blocked.actions.saving")
        : t("settings.blocked.actions.unblock")}
    </button>
  );
};

const UnmuteButton = ({ username }: { username: string }) => {
  const { t } = useTranslation();
  const unmuteMutation = useUnmuteUser(username);

  return (
    <button
      type="button"
      disabled={unmuteMutation.isPending}
      onClick={() => unmuteMutation.mutate()}
      className="shrink-0 rounded-[3px] border border-[color:var(--line-strong)] px-2.5 py-1 text-xs text-foreground transition-colors hover:bg-foreground/5 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {unmuteMutation.isPending
        ? t("settings.blocked.actions.saving")
        : t("settings.blocked.actions.unmute")}
    </button>
  );
};

const formatDay = (date: Date) =>
  formatDateValue(date, { month: "short", day: "numeric" });

const UserRow = ({ moderatedUser, action }: { moderatedUser: ModeratedUser; action: "unblock" | "unmute" }) => {
  const { t } = useTranslation();
  const label = action === "unblock"
    ? t("settings.blocked.labels.blocked")
    : t("settings.blocked.labels.muted");

  return (
    <li className="flex items-center gap-3 border-b border-[color:var(--line)] py-2.5">
      <Link to="/profile/$username" params={{ username: moderatedUser.username }} className="shrink-0">
        <UserAvatar
          avatarUrl={moderatedUser.avatarUrl ?? null}
          username={moderatedUser.username}
          initial={moderatedUser.username.slice(0, 1).toUpperCase()}
          className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-[3px]"
        />
      </Link>
      <Link to="/profile/$username" params={{ username: moderatedUser.username }} className="min-w-0 flex-1 truncate text-[13px] text-foreground">
        {`@${moderatedUser.username}`}
      </Link>
      <span className="shrink-0 font-mono text-[10px] tracking-[0.04em] uppercase text-muted-foreground">
        {t("settings.blocked.timestamp", { label, date: formatDay(moderatedUser.createdAt) })}
      </span>
      {action === "unblock" ? <UnblockButton username={moderatedUser.username} /> : <UnmuteButton username={moderatedUser.username} />}
    </li>
  );
};

const LoadMoreRow = ({
  label,
  isLoading,
  onLoadMore,
}: {
  label: string;
  isLoading: boolean;
  onLoadMore: () => void;
}) => {
  const { t } = useTranslation();
  return (
    <div className="flex justify-center px-5 py-3">
      <button
        type="button"
        aria-label={label}
        disabled={isLoading}
        onClick={onLoadMore}
        className="text-xs text-muted-foreground underline-offset-4 hover:underline disabled:opacity-60"
      >
        {isLoading ? t("settings.actions.loading") : t("settings.actions.loadMore")}
      </button>
    </div>
  );
};

type ListKind = "blocked" | "muted";

const KIND_KEYS = {
  loading: {
    blocked: "settings.blocked.loading.blocked",
    muted: "settings.blocked.loading.muted",
  },
  loadError: {
    blocked: "settings.blocked.loadError.blocked",
    muted: "settings.blocked.loadError.muted",
  },
  loadMoreAria: {
    blocked: "settings.blocked.loadMoreAria.blocked",
    muted: "settings.blocked.loadMoreAria.muted",
  },
} as const;

const kindKey = (kind: ListKind, key: keyof typeof KIND_KEYS) => KIND_KEYS[key][kind];

export const SettingsBlockedSection = () => {
  const { t } = useTranslation();
  const blockedQuery = useBlockedUsers();
  const mutedQuery = useMutedUsers();
  const [kind, setKind] = useState<ListKind>("blocked");

  const kindLower = (value: ListKind) =>
    value === "blocked"
      ? t("settings.blocked.kinds.blocked")
      : t("settings.blocked.kinds.muted");
  const kindLabel = (value: ListKind) =>
    value === "blocked"
      ? t("settings.blocked.labels.blocked")
      : t("settings.blocked.labels.muted");

  const countOf = (query: typeof blockedQuery) =>
    `${formatNumber(query.data?.length ?? 0)}${query.hasNextPage ? "+" : ""}`;
  const counts = { blocked: countOf(blockedQuery), muted: countOf(mutedQuery) };
  const options = (["blocked", "muted"] as const).map((value) => ({
    value,
    word: t("settings.blocked.option", { kind: kindLower(value), formatted: counts[value] }),
    label: t("settings.blocked.option", { kind: kindLabel(value), formatted: counts[value] }),
  }));
  const other: ListKind = kind === "blocked" ? "muted" : "blocked";
  const query = kind === "blocked" ? blockedQuery : mutedQuery;

  return (
    <section>
      <h2 className="mb-5 font-display text-[26px] leading-[1.1] font-bold">{t("settings.blocked.title")}</h2>
      <p className="body-s text-muted-foreground">
        {t("settings.blocked.showingPrefix")}
        <SentenceSelect value={kind} options={options} onChange={setKind} />
        {t("settings.blocked.showingSuffix", {
          other: kindLower(other),
          formatted: counts[other],
        })}
      </p>

      {query.isPending ? (
        <LoadingRegion label={t(kindKey(kind, "loading"))}>
          <LineRowsSkeleton count={3} />
        </LoadingRegion>
      ) : query.isError ? (
        <p className="py-6 text-xs text-muted-foreground">{t(kindKey(kind, "loadError"))}</p>
      ) : query.data.length === 0 ? (
        <p className="py-6 text-xs text-muted-foreground">
          {kind === "blocked"
            ? t("settings.blocked.emptyBlocked")
            : t("settings.blocked.emptyMuted")}
        </p>
      ) : (
        <ul className="mt-3 border-t border-[color:var(--line)]">
          {query.data.map((moderatedUser) => (
            <UserRow key={moderatedUser.id} moderatedUser={moderatedUser} action={kind === "blocked" ? "unblock" : "unmute"} />
          ))}
        </ul>
      )}
      {query.hasNextPage ? (
        <LoadMoreRow
          label={t(kindKey(kind, "loadMoreAria"))}
          isLoading={query.isFetchingNextPage}
          onLoadMore={() => void query.fetchNextPage()}
        />
      ) : null}

      <p className="mt-4 text-xs text-muted-foreground">
        {kind === "blocked"
          ? t("settings.blocked.explainer.blocked")
          : t("settings.blocked.explainer.muted")}
      </p>
    </section>
  );
};
