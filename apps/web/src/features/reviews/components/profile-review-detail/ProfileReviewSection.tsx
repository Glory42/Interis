import { useState } from "react";
import { Check, Eye, Flag, Heart, MessageSquare, Pencil, Share2, Trash2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReviewDetail } from "@/features/reviews/api";
import { cssVariables } from "@/lib/css-variables";
import { cn } from "@/lib/utils";
import { TickLoader } from "@/components/ui/tick-loader";

type ProfileReviewSectionProps = {
  detail: ReviewDetail;
  canReadSpoiler: boolean;
  onRevealSpoiler: () => void;
  likeBusy: boolean;
  onToggleLike: () => void;
  showReportAction: boolean;
  onReport: () => void;
  // Set on the viewer's own review.
  ownerActions?: { onEdit: () => void; onDelete: () => void };
};

export const ProfileReviewSection = ({
  detail,
  canReadSpoiler,
  onRevealSpoiler,
  likeBusy,
  onToggleLike,
  showReportAction,
  onReport,
  ownerActions,
}: ProfileReviewSectionProps) => {
  const [shareStatus, setShareStatus] = useState<"idle" | "copied" | "failed">("idle");
  const isTv = detail.mediaType === "tv";
  const isLiked = detail.engagement.viewerHasLiked === true;
  const paragraphs = detail.content.split(/\n{2,}/);

  const shareReview = async () => {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      const shareUrl = `${window.location.origin}/reviews/${encodeURIComponent(detail.author.username)}/${encodeURIComponent(detail.id)}`;
      await navigator.clipboard.writeText(shareUrl);
      setShareStatus("copied");
    } catch {
      setShareStatus("failed");
    }
    window.setTimeout(() => setShareStatus("idle"), 2000);
  };

  return (
    <section
      aria-label="Review"
      className="min-w-0"
      style={cssVariables({ "--review-accent": isTv ? "var(--module-serial)" : "var(--module-movie)" })}
    >
      {detail.containsSpoilers && !canReadSpoiler ? (
        <div className="flex flex-wrap items-center gap-3 rounded-[3px] border border-dashed border-[color:color-mix(in_srgb,var(--warning)_44%,transparent)] bg-[color:color-mix(in_srgb,var(--surface)_26%,transparent)] p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[color:color-mix(in_srgb,var(--warning)_40%,transparent)] text-[color:var(--warning)]">
            <TriangleAlert aria-hidden className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="display-4 text-foreground">This review contains spoilers</p>
            <p className="body-s mt-1 text-muted-foreground">{`Reveal it only if you've already seen ${detail.media.title}.`}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRevealSpoiler}
            className="border-[color:color-mix(in_srgb,var(--warning)_55%,transparent)] text-[color:var(--warning)] hover:bg-[color:color-mix(in_srgb,var(--warning)_12%,transparent)]"
          >
            <Eye aria-hidden className="size-3.5" />
            Reveal review
          </Button>
        </div>
      ) : null}

      <div
        aria-hidden={!canReadSpoiler}
        className={cn(
          "flex flex-col gap-[18px] border-l-2 pl-4 sm:pl-5",
          !canReadSpoiler && "hidden",
        )}
        style={{ borderColor: "color-mix(in srgb, var(--review-accent) 46%, transparent)" }}
      >
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="user-text whitespace-pre-wrap text-[15.5px] leading-[1.78] text-foreground/95">
            {paragraph}
          </p>
        ))}
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-2.5 border-t border-[color:var(--line)] pt-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={likeBusy}
            aria-pressed={isLiked}
            onClick={() => {
              void onToggleLike();
            }}
          >
            {likeBusy ? (
              <TickLoader />
            ) : (
              <Heart
                aria-hidden
                className={cn("size-3.5", isLiked && "fill-current text-[color:var(--like)]")}
              />
            )}
            <span>{isLiked ? "Liked" : "Like"}</span>
            <span className="font-mono tabular-nums">{detail.engagement.likeCount}</span>
          </Button>

          <Button asChild variant="outline" size="sm">
            <a href="#review-comments">
              <MessageSquare aria-hidden className="size-3.5" />
              <span>Comments</span>
              <span className="font-mono tabular-nums">{detail.engagement.commentCount}</span>
            </a>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-live="polite"
            onClick={() => void shareReview()}
          >
            {shareStatus === "copied" ? (
              <Check aria-hidden className="size-3.5 text-[color:var(--success)]" />
            ) : (
              <Share2 aria-hidden className="size-3.5" />
            )}
            <span>{shareStatus === "copied" ? "Link copied" : shareStatus === "failed" ? "Couldn't copy" : "Share"}</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {showReportAction ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-muted-foreground hover:border-destructive/55 hover:text-destructive"
              onClick={onReport}
            >
              <Flag aria-hidden className="size-3.5" />
              Report
            </Button>
          ) : null}

          {ownerActions ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Edit review"
                onClick={ownerActions.onEdit}
              >
                <Pencil aria-hidden className="size-3.5" />
                Edit
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-muted-foreground hover:border-destructive/55 hover:text-destructive"
                aria-label="Delete review"
                onClick={ownerActions.onDelete}
              >
                <Trash2 aria-hidden className="size-3.5" />
                Delete
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
};
