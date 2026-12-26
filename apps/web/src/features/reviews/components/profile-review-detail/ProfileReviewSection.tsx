import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Eye, Flag, Heart, MessageSquare, Pencil, Share2, Trash2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format-locale";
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
  const { t } = useTranslation();
  const [shareStatus, setShareStatus] = useState<"idle" | "copied" | "failed">("idle");
  const isTv = detail.mediaType === "tv";
  const isLiked = detail.engagement.viewerHasLiked === true;
  const paragraphs = detail.content.split(/\n{2,}/);

  const shareReview = async () => {
    try {
      if (!navigator.clipboard) {
        setShareStatus("failed");
      } else {
        const shareUrl = `${window.location.origin}/reviews/${encodeURIComponent(detail.author.username)}/${encodeURIComponent(detail.id)}`;
        await navigator.clipboard.writeText(shareUrl);
        setShareStatus("copied");
      }
    } catch {
      setShareStatus("failed");
    }
    window.setTimeout(() => setShareStatus("idle"), 2000);
  };

  return (
    <section
      aria-label={t("reviews.detail.actions.aria")}
      className="min-w-0"
      style={cssVariables({ "--review-accent": isTv ? "var(--module-serial)" : "var(--module-movie)" })}
    >
      {detail.containsSpoilers && !canReadSpoiler ? (
        <div className="flex flex-wrap items-center gap-3 rounded-[3px] border border-dashed border-[color:color-mix(in_srgb,var(--warning)_44%,transparent)] bg-[color:color-mix(in_srgb,var(--surface)_26%,transparent)] p-4">
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[color:color-mix(in_srgb,var(--warning)_40%,transparent)] text-[color:var(--warning)]">
            <TriangleAlert aria-hidden className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="display-4 text-foreground">{t("reviews.detail.spoiler.title")}</p>
            <p className="body-s mt-1 text-muted-foreground">
              {t("reviews.detail.spoiler.body", { title: detail.media.title })}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRevealSpoiler}
            className="border-[color:color-mix(in_srgb,var(--warning)_55%,transparent)] text-[color:var(--warning)] hover:bg-[color:color-mix(in_srgb,var(--warning)_12%,transparent)]"
          >
            <Eye aria-hidden className="size-3.5" />
            {t("reviews.detail.spoiler.reveal")}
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
            <span>{isLiked ? t("reviews.detail.actions.liked") : t("reviews.detail.actions.like")}</span>
            <span className="font-mono tabular-nums">{formatNumber(detail.engagement.likeCount)}</span>
          </Button>

          <Button asChild variant="outline" size="sm">
            <a href="#review-comments">
              <MessageSquare aria-hidden className="size-3.5" />
              <span>{t("reviews.detail.actions.comments")}</span>
              <span className="font-mono tabular-nums">{formatNumber(detail.engagement.commentCount)}</span>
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
            <span>
              {shareStatus === "copied"
                ? t("reviews.detail.actions.copied")
                : shareStatus === "failed"
                  ? t("reviews.detail.actions.copyFailed")
                  : t("reviews.detail.actions.share")}
            </span>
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
              {t("reviews.detail.actions.report")}
            </Button>
          ) : null}

          {ownerActions ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={t("reviews.detail.actions.editAria")}
                onClick={ownerActions.onEdit}
              >
                <Pencil aria-hidden className="size-3.5" />
                {t("reviews.detail.actions.edit")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-muted-foreground hover:border-destructive/55 hover:text-destructive"
                aria-label={t("reviews.detail.actions.deleteAria")}
                onClick={ownerActions.onDelete}
              >
                <Trash2 aria-hidden className="size-3.5" />
                {t("reviews.detail.actions.delete")}
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
};
