import { memo } from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import type { FeedListPreview } from "@/features/feed/types";
import { ListCoverStack } from "@/components/lists/ListCoverStack";
import { listKindMeta } from "@/components/lists/list-kind";
import { formatNumber } from "@/lib/format-locale";
import { cn } from "@/lib/utils";

type FeedListPreviewCardProps = {
  list: FeedListPreview;
  username: string;
  className?: string;
};

// A created list carries the same summary people recognize from the profile:
// four covers, title, description and a scannable count/kind line.
export const FeedListPreviewCard = memo(function FeedListPreviewCard({
  list,
  username,
  className,
}: FeedListPreviewCardProps) {
  const { t } = useTranslation();
  const kind = listKindMeta(list.derivedType);
  const KindIcon = kind?.Icon ?? null;
  const kindLabel =
    list.derivedType === "movie"
      ? t("feed.kinds.film")
      : list.derivedType === "serial"
        ? t("feed.kinds.tv")
        : list.derivedType === "mixed"
          ? t("feed.kinds.mixed")
          : kind?.label;

  return (
    <Link
      to="/profile/$username/lists/$listId"
      params={{ username, listId: list.id }}
      className={cn("group flex items-start gap-4 transition-colors", className)}
      viewTransition
    >
      <ListCoverStack covers={list.coverImages} size="compact" emptyCount={list.itemCount} />
      <div className="min-w-0 flex-1">
        <h3 className="user-text font-display text-lg leading-[1.15] font-bold tracking-[-0.01em] text-foreground transition-colors group-hover:text-primary">
          {list.title}
        </h3>
        {list.description ? (
          <p className="user-text mt-1 line-clamp-2 text-[12.5px] leading-[1.48] text-muted-foreground">
            {list.description}
          </p>
        ) : null}
        <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-[9.5px] text-muted-foreground">
          <span>
            {t(list.itemCount === 1 ? "feed.listPreview.itemOne" : "feed.listPreview.itemMany", {
              formattedCount: formatNumber(list.itemCount),
            })}
          </span>
          {kind && KindIcon ? (
            <>
              <span className="text-[color:var(--faint)]">·</span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 font-semibold uppercase tracking-[0.12em]",
                  kind.color,
                )}
              >
                <KindIcon aria-hidden className="size-3" />
                {kindLabel}
              </span>
            </>
          ) : null}
          {list.isRanked ? (
            <>
              <span className="text-[color:var(--faint)]">·</span>
              <span className="inline-flex items-center rounded-[2px] border border-[color:var(--line-strong)] px-1 py-0.5 text-[8px] uppercase tracking-[0.1em]">
                {t("feed.listPreview.ranked")}
              </span>
            </>
          ) : null}
        </div>
      </div>
    </Link>
  );
});
