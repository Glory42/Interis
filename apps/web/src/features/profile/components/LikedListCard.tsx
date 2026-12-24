import { memo } from "react";
import { Link } from "@tanstack/react-router";
import type { LikedList } from "@/features/profile/api";
import { formatRelativeTime } from "@/lib/time";
import { ListCoverStack } from "@/components/lists/ListCoverStack";
import { listKindMeta } from "@/components/lists/list-kind";

export const LikedListCard = memo(function LikedListCard({ list }: { list: LikedList }) {
  const derivedTypeLabel = listKindMeta(list.derivedType)?.label.toUpperCase() ?? null;

  return (
    <Link
      to="/profile/$username/lists/$listId"
      params={{ username: list.ownerUsername, listId: list.id }}
      className="group flex items-center gap-5 border-b border-border/50 py-5 transition-opacity last:border-0 hover:opacity-90"
    >
      <ListCoverStack covers={list.coverImages} size="liked" emptyCount={list.itemCount} />

      <div className="min-w-0 flex-1">
        <p className="mb-0.5 font-mono text-[10px] text-muted-foreground">
          by{" "}
          <span className="user-text shell-accent">
            {list.ownerDisplayUsername ?? list.ownerUsername}
          </span>
        </p>
        <h3 className="user-text mb-1 font-mono text-base font-semibold text-foreground group-hover:text-foreground/90">
          {list.title}
        </h3>
        {list.description ? (
          <p className="user-text mb-2 line-clamp-1 font-mono text-xs text-muted-foreground">
            {list.description}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] font-semibold shell-accent">
            {list.itemCount}
          </span>
          <span className="font-mono text-[11px] text-muted-foreground">items</span>
          <span className="font-mono text-[11px] text-muted-foreground">·</span>
          <span className="font-mono text-[11px] text-muted-foreground">
            liked {formatRelativeTime(list.likedAt)}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
        {derivedTypeLabel ? (
          <span className="rounded-full border border-border/60 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            {derivedTypeLabel}
          </span>
        ) : null}
        {list.isRanked ? (
          <span className="rounded-full border border-border/60 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            RANKED
          </span>
        ) : null}
      </div>
    </Link>
  );
});
