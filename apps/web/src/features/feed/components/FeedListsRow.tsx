import { useState } from "react";
import { useTranslation } from "react-i18next";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { FeedCardHeader } from "@/features/feed/components/FeedCardHeader";
import { FeedListPreviewCard } from "@/features/feed/components/FeedListPreviewCard";
import type { FeedRow } from "@/features/feed/types";
import { formatNumber } from "@/lib/format-locale";

type ListsRow = Extract<FeedRow, { kind: "lists" }>;

const INITIAL_VISIBLE = 3;

// Several lists created in one same-day run: one actor header, then compact
// list summaries with covers + description instead of repeated activity cards.
export const FeedListsRow = ({ row }: { row: ListsRow }) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? row.lists : row.lists.slice(0, INITIAL_VISIBLE);
  const hiddenCount = row.lists.length - visible.length;
  const actorName = row.actor.displayUsername ?? row.actor.username;
  const actorInitial = row.actor.username.slice(0, 1).toUpperCase();

  return (
    <article className="surface-card flex gap-3 p-4">
      <UserAvatar
        avatarUrl={row.actor.avatarUrl ?? null}
        username={row.actor.username}
        initial={actorInitial}
        className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden text-sm font-bold text-foreground"
        style={{ background: "linear-gradient(135deg, var(--primary), var(--accent))" }}
      />

      <div className="min-w-0 flex-1">
        <FeedCardHeader
          username={row.actor.username}
          displayName={actorName}
          createdAt={row.createdAt}
        />
        <p className="mt-0.5 text-[15px] leading-snug text-foreground/90">
          {t(row.lists.length === 1 ? "feed.lists.createdOne" : "feed.lists.createdMany", {
            formattedCount: formatNumber(row.lists.length),
          })}
        </p>

        <div className="mt-3 flex flex-col border-t border-[color:var(--line)]">
          {visible.map((list) => (
            <FeedListPreviewCard
              key={list.id}
              list={list}
              username={row.actor.username}
              className="border-b border-[color:var(--line)] py-3 last:border-b-0"
            />
          ))}
        </div>

        {hiddenCount > 0 || expanded ? (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((open) => !open)}
            className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-foreground underline decoration-[color:var(--line-strong)] underline-offset-2 hover:text-primary"
          >
            {expanded
              ? t("feed.lists.showFewer")
              : t(hiddenCount === 1 ? "feed.lists.moreOne" : "feed.lists.moreMany", {
                  formattedCount: formatNumber(hiddenCount),
                })}
          </button>
        ) : null}
      </div>
    </article>
  );
};
