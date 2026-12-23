import { memo } from "react";
import { FeedActivityCard } from "@/features/feed/components/FeedActivityCard";
import {
  CompactActivityRow,
  CompactEpisodesRow,
  CompactListsRow,
  CompactTitleRow,
} from "@/features/feed/components/FeedCompactRows";
import { EpisodesCard, FollowsLine, TitlesLine } from "@/features/feed/components/FeedFoldedRows";
import { FeedListsRow } from "@/features/feed/components/FeedListsRow";
import { FeedTitleCard } from "@/features/feed/components/FeedTitleCard";
import type { FeedRow } from "@/features/feed/types";

type FeedRowViewProps = {
  row: FeedRow;
  // "compact" is the profile overview's smaller row.
  variant?: "card" | "compact";
};

// One row of the Following Feed or the profile overview. The row kind's card
// and compact layouts live beside each other; this is the one switch.
export const FeedRowView = memo(function FeedRowView({ row, variant = "card" }: FeedRowViewProps) {
  const compact = variant === "compact";

  switch (row.kind) {
    case "title":
      return compact ? <CompactTitleRow group={row.group} /> : <FeedTitleCard group={row.group} day={row.day} />;
    case "titles":
      return <TitlesLine row={row} variant={variant} />;
    case "follows":
      return <FollowsLine row={row} variant={variant} />;
    case "episodes":
      return compact ? <CompactEpisodesRow row={row} /> : <EpisodesCard row={row} />;
    case "lists":
      return compact ? <CompactListsRow row={row} /> : <FeedListsRow row={row} />;
    case "activity":
      return compact ? <CompactActivityRow item={row.item} /> : <FeedActivityCard item={row.item} />;
  }
});
