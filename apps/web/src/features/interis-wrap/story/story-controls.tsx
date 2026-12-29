import { memo } from "react";
import { useTranslation } from "react-i18next";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

type StoryControlsProps = {
  year: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onExit: () => void;
};

export const StoryControls = memo(
  ({ year, isMuted, onToggleMute, onExit }: StoryControlsProps) => {
    const { t } = useTranslation();
    return (
      <div className="recap-controls">
        <span className="recap-brand">{t("interisWrapStory.controls.brand", { year })}</span>
        <div className="recap-control-actions">
          <button
            type="button"
            className="recap-icon-btn"
            aria-label={
              isMuted
                ? t("interisWrapStory.controls.unmute")
                : t("interisWrapStory.controls.mute")
            }
            data-story-control
            onClick={onToggleMute}
          >
            {isMuted ? (
              <VolumeX aria-hidden className="size-4" />
            ) : (
              <Volume2 aria-hidden className="size-4" />
            )}
          </button>
          <button
            type="button"
            className="recap-icon-btn"
            aria-label={t("interisWrapStory.controls.exit")}
            data-story-control
            onClick={onExit}
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      </div>
    );
  },
);

StoryControls.displayName = "StoryControls";

type StoryTransportProps = {
  index: number;
  lastIndex: number;
  progress: number;
  isPaused: boolean;
  onBack: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onReplay: () => void;
};

export const StoryTransport = memo(
  ({
    index,
    lastIndex,
    progress,
    isPaused,
    onBack,
    onTogglePlay,
    onNext,
    onReplay,
  }: StoryTransportProps) => {
    const { t } = useTranslation();
    const isLast = index === lastIndex;
    const fill = index === 0 ? 0 : Math.max(0, Math.min(1, progress));

    return (
      <nav
        className="recap-transport"
        aria-label={t("interisWrapStory.controls.transportLabel")}
      >
        <button
          type="button"
          className="recap-transport-btn"
          aria-label={t("interisWrapStory.controls.back")}
          data-story-control
          onClick={onBack}
        >
          <ChevronLeft aria-hidden className="size-4" />
          <span className="recap-transport-label">
            {t("interisWrapStory.controls.back")}
          </span>
        </button>

        {isLast ? (
          <button
            type="button"
            className="recap-transport-btn"
            aria-label={t("interisWrapStory.controls.replay")}
            data-story-control
            onClick={onReplay}
          >
            <RotateCcw aria-hidden className="size-4" />
            <span className="recap-transport-label">
              {t("interisWrapStory.end.replay")}
            </span>
          </button>
        ) : (
          <>
            <button
              type="button"
              className="recap-transport-btn recap-transport-btn--play"
              aria-label={t(
                isPaused
                  ? "interisWrapStory.controls.play"
                  : "interisWrapStory.controls.pause",
              )}
              data-story-control
              onClick={onTogglePlay}
            >
              <span
                aria-hidden
                className="recap-transport-fill"
                style={{ transform: `scaleX(${fill})` }}
              />
              {isPaused ? (
                <Play aria-hidden className="size-4" />
              ) : (
                <Pause aria-hidden className="size-4" />
              )}
              <span className="recap-transport-label">
                {t(
                  isPaused
                    ? "interisWrapStory.controls.play"
                    : "interisWrapStory.controls.pause",
                )}
              </span>
            </button>
            <button
              type="button"
              className="recap-transport-btn"
              aria-label={t("interisWrapStory.controls.next")}
              data-story-control
              onClick={onNext}
            >
              <span className="recap-transport-label">
                {t("interisWrapStory.controls.next")}
              </span>
              <ChevronRight aria-hidden className="size-4" />
            </button>
          </>
        )}
      </nav>
    );
  },
);

StoryTransport.displayName = "StoryTransport";
