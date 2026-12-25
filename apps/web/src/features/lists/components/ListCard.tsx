import { memo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { formatNumber } from "@/lib/format-locale";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/time";
import type { ListSummary } from "@/features/lists/api";
import { ListCoverStack } from "@/components/lists/ListCoverStack";
import { listKindMeta } from "@/components/lists/list-kind";

const VisibilityTag = ({ isPublic }: { isPublic: boolean }) => {
  const { t } = useTranslation();
  return (
    <span
      className="inline-flex items-center rounded-[2px] border px-1 py-0.5 font-mono text-[8px] leading-none font-medium uppercase tracking-[0.1em]"
      style={{
        borderColor: isPublic
          ? "color-mix(in srgb, var(--series) 40%, transparent)"
          : "color-mix(in srgb, var(--foreground) 22%, transparent)",
        color: isPublic
          ? "var(--series)"
          : "color-mix(in srgb, var(--foreground) 58%, transparent)",
      }}
    >
      {isPublic ? t("lists.card.public") : t("lists.card.private")}
    </span>
  );
};

const TinyTag = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center rounded-[2px] border border-[color:var(--line-strong)] px-1 py-0.5 font-mono text-[8px] leading-none font-medium uppercase tracking-[0.1em] text-muted-foreground">
    {children}
  </span>
);

type ListCardProps = {
  list: ListSummary;
  username: string;
  index: number;
  showVisibility: boolean;
};

// One ledger row: index, overlapping covers, title + note, then scannable columns on wide screens.
export const ListCard = memo(function ListCard({
  list,
  username,
  index,
  showVisibility,
}: ListCardProps) {
  const { t } = useTranslation();
  // A List shared with this profile's user lives under its owner's profile.
  const isShared = list.role === "collaborator";
  const linkUsername = isShared && list.ownerUsername ? list.ownerUsername : username;

  const kind = listKindMeta(list.derivedType);
  const KindIcon = kind?.Icon ?? null;
  const kindLabel =
    list.derivedType === "movie"
      ? t("lists.kind.film")
      : list.derivedType === "serial"
        ? t("lists.kind.tv")
        : list.derivedType === "mixed"
          ? t("lists.kind.mixed")
          : null;
  const itemCount = formatNumber(list.itemCount);
  const relativeUpdated = formatRelativeTime(list.updatedAt);

  return (
    <Link
      to="/profile/$username/lists/$listId"
      params={{ username: linkUsername, listId: list.id }}
      className="group -mx-1.5 grid grid-cols-[22px_74px_minmax(0,1fr)] items-start gap-x-2.5 rounded-[2px] border-b border-[color:var(--line)] px-1.5 py-3 transition-colors hover:bg-foreground/5 sm:grid-cols-[24px_78px_minmax(0,1fr)_22px] lg:grid-cols-[30px_88px_minmax(0,1fr)_58px_116px_78px_24px] lg:items-center lg:gap-x-3.5 lg:py-[13px]"
    >
      <span
        aria-hidden="true"
        className="pt-0.5 font-mono text-[9.5px] tabular-nums text-[color:var(--faint)] lg:pt-0"
      >
        {String(index + 1).padStart(2, "0")}
      </span>

      <ListCoverStack covers={list.coverImages} size="card" emptyCount={list.itemCount} />

      <span className="min-w-0">
        <h3 className="user-text font-display text-lg leading-[1.15] font-bold tracking-[-0.01em] text-foreground transition-colors group-hover:text-primary lg:text-xl">
          {list.title}
        </h3>
        {list.description ? (
          <p className="user-text mt-1 line-clamp-1 text-[12.5px] leading-[1.48] text-muted-foreground">
            {list.description}
          </p>
        ) : null}

        <span className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-[9.5px] text-muted-foreground lg:hidden">
          <span>
            <span className="font-semibold text-primary">{itemCount}</span> {t("lists.card.items")}
          </span>
          <span className="text-[color:var(--faint)]">·</span>
          <span>{t("lists.card.updatedAt", { time: relativeUpdated })}</span>
          <span className="text-[color:var(--faint)]">·</span>
          {kind && KindIcon && kindLabel ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 font-semibold uppercase tracking-[0.12em]",
                kind.color,
              )}
            >
              <KindIcon aria-hidden className="size-3" />
              {kindLabel}
            </span>
          ) : null}
          {showVisibility ? <VisibilityTag isPublic={list.isPublic} /> : null}
          {isShared ? <TinyTag>{t("lists.card.shared")}</TinyTag> : null}
          {list.isRanked ? <TinyTag>{t("lists.card.ranked")}</TinyTag> : null}
        </span>
      </span>

      <span className="hidden text-right font-mono text-[11px] whitespace-nowrap text-muted-foreground lg:block">
        <span className="font-semibold text-foreground">{itemCount}</span> {t("lists.card.items")}
      </span>

      <span className="hidden font-mono text-[9.5px] leading-[1.4] whitespace-nowrap text-[color:var(--faint)] lg:block">
        {t("lists.card.updated")}
        <br />
        {relativeUpdated}
      </span>

      <span className="hidden lg:flex lg:flex-col lg:items-start lg:gap-1">
        {kind && KindIcon && kindLabel ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em]",
              kind.color,
            )}
          >
            <KindIcon aria-hidden className="size-3" />
            {kindLabel}
          </span>
        ) : null}
        {showVisibility ? <VisibilityTag isPublic={list.isPublic} /> : null}
        {isShared ? <TinyTag>{t("lists.card.shared")}</TinyTag> : null}
        {list.isRanked ? <TinyTag>{t("lists.card.ranked")}</TinyTag> : null}
      </span>

      <span
        aria-hidden="true"
        className="hidden -translate-x-1 place-items-center text-[color:var(--faint)] opacity-0 transition-all group-hover:translate-x-0 group-hover:text-primary group-hover:opacity-100 sm:grid"
      >
        <ArrowRight className="size-3.5" />
      </span>
    </Link>
  );
});
