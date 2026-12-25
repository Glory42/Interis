import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Pause, Play, Volume2, VolumeX, X } from "lucide-react";

type StoryControlsProps = {
  year: number;
  isPaused: boolean;
  isMuted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
  onExit: () => void;
};

export const StoryControls = memo(
  ({ year, isPaused, isMuted, onPause, onToggleMute, onExit }: StoryControlsProps) => {
    const { t } = useTranslation();
    return (
      <div className="recap-controls">
        <span className="recap-brand">{t("yearReviewStory.controls.brand", { year })}</span>
        <div className="recap-control-actions">
          <button
            type="button"
            className="recap-icon-btn"
            aria-label={
              isMuted
                ? t("yearReviewStory.controls.unmute")
                : t("yearReviewStory.controls.mute")
            }
            data-story-control
            onClick={onToggleMute}
          >
            {isMuted ? (
              <VolumeX aria-hidden className="size-3" />
            ) : (
              <Volume2 aria-hidden className="size-3" />
            )}
          </button>
          <button
            type="button"
            className="recap-icon-btn"
            aria-label={
              isPaused ? t("yearReviewStory.controls.play") : t("yearReviewStory.controls.pause")
            }
            data-story-control
            onClick={onPause}
          >
            {isPaused ? (
              <Play aria-hidden className="size-3" />
            ) : (
              <Pause aria-hidden className="size-3" />
            )}
          </button>
          <button
            type="button"
            className="recap-icon-btn"
            aria-label={t("yearReviewStory.controls.exit")}
            data-story-control
            onClick={onExit}
          >
            <X aria-hidden className="size-3" />
          </button>
        </div>
      </div>
    );
  },
);

StoryControls.displayName = "StoryControls";
