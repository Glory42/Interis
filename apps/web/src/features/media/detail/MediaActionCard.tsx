import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { LaunchTrack } from "@/components/film/rating/LaunchTrack";
import { AddToListDialog } from "@/features/lists/components/AddToListDialog";
import type { MediaAction } from "@/features/media/detail/MediaActionsSidebar";
import { formatWatchedLabel } from "@/features/media/detail/watched-label";
import type { MediaModuleStyles } from "@/features/media/styles";
import { formatNumber } from "@/lib/format-locale";

type MediaActionCardProps = {
  moduleStyles: MediaModuleStyles;
  logSlot: ReactNode;
  tmdbId: number;
  itemType: "movie" | "serial";
  viewerUsername: string | null;
  // The viewer's latest watch, shown as "Watched Nov 2 · view diary" under Log.
  lastWatchedDate?: string | null;
  currentRating: number | null;
  onRatingChange: (rating: number | null) => void;
  isRatingSaving: boolean;
  isAuthenticated: boolean;
  isInteractionBusy: boolean;
  isInteractionLoading?: boolean;
  // Watched, liked and watchlist, in that order; Lists is added after them.
  actions: MediaAction[];
};

const segmentClass =
  "flex min-h-14 flex-col items-center justify-center gap-1 border-l border-[color:var(--line)] text-[11px] transition-colors first:border-l-0 disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:size-4";

const scoreLabel = (rating: number) =>
  Number.isInteger(rating)
    ? formatNumber(rating)
    : formatNumber(rating, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// One primary Log, a row of quick toggles, and the rocket rating under them.
export const MediaActionCard = ({
  moduleStyles,
  logSlot,
  tmdbId,
  itemType,
  viewerUsername,
  lastWatchedDate,
  currentRating,
  onRatingChange,
  isRatingSaving,
  isAuthenticated,
  isInteractionBusy,
  isInteractionLoading = false,
  actions,
}: MediaActionCardProps) => {
  const { t } = useTranslation();

  if (!isAuthenticated) {
    return (
      <div className="rounded-xl border border-dashed border-[color:var(--line-strong)] p-4">
        <p className="body font-semibold text-foreground">
          {itemType === "movie"
            ? t("mediaDetail.actionCard.trackFilm")
            : t("mediaDetail.actionCard.trackShow")}
        </p>
        <p className="body-s mt-0.5 text-muted-foreground">
          {t("mediaDetail.actionCard.signInPrompt")}
        </p>
        <Link
          to="/login"
          className="mt-3 inline-flex rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/85"
          viewTransition
        >
          {t("mediaDetail.actionCard.signIn")}
        </Link>
      </div>
    );
  }

  const watchedLabel = formatWatchedLabel(lastWatchedDate);

  return (
    <div className="space-y-3">
      <div>
        {logSlot}
        {watchedLabel ? (
          <p className="body-s mt-1.5 text-center text-muted-foreground">
            {watchedLabel}
            {viewerUsername ? (
              <>
                {" · "}
                <Link to="/profile/$username/diary" params={{ username: viewerUsername }} className="text-primary hover:underline">
                  {t("mediaDetail.actionCard.viewDiary")}
                </Link>
              </>
            ) : null}
          </p>
        ) : null}
      </div>

      <div
        role="group"
        aria-label={t("mediaDetail.actionCard.activityAria")}
        className="grid grid-cols-4 overflow-hidden rounded-xl border border-[color:var(--line)]"
      >
        {actions.map((action) => {
          const isActive = !isInteractionLoading && action.isActive;
          const activeColor = action.key === "liked" ? "var(--like)" : "var(--primary)";
          return (
            <button
              key={action.key}
              type="button"
              aria-pressed={isActive}
              disabled={isInteractionBusy}
              onClick={action.onToggle}
              className={segmentClass}
              style={{ color: isActive ? activeColor : moduleStyles.muted }}
            >
              {isActive ? action.activeIcon : action.inactiveIcon}
              <span>{isActive ? action.activeLabel : action.inactiveLabel}</span>
            </button>
          );
        })}
        <AddToListDialog
          tmdbId={tmdbId}
          itemType={itemType}
          triggerClassName={segmentClass}
          triggerStyle={{ color: moduleStyles.muted }}
        />
      </div>

      <div
        role="group"
        aria-label={t("mediaDetail.actionCard.yourRating")}
        className="rounded-xl border px-3.5 pt-3 pb-3.5"
        style={{ borderColor: moduleStyles.border, background: moduleStyles.panelElevated }}
      >
        <div className="flex items-baseline justify-between">
          <span className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground">
            {t("mediaDetail.actionCard.yourRating")}
          </span>
          <span className="font-mono text-xl font-bold text-primary">
            {currentRating === null ? "–" : scoreLabel(currentRating)}
            <span className="text-xs font-normal text-muted-foreground">/10</span>
          </span>
        </div>
        <LaunchTrack
          value={currentRating}
          onCommit={onRatingChange}
          disabled={isRatingSaving}
          footer="scale"
          className="mt-1 max-w-none"
        />
        <p className="mt-1.5 text-[11px] text-muted-foreground/80">
          {currentRating === null
            ? t("mediaDetail.actionCard.ratingHint")
            : t("mediaDetail.actionCard.ratingHintClear", {
                score: scoreLabel(currentRating),
              })}
        </p>
      </div>
    </div>
  );
};
