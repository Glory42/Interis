import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import FocusLock from "react-focus-lock";
import type { MouseEvent, PointerEvent, ReactNode } from "react";
import { StoryControls } from "./story-controls";
import { StoryProgress } from "./story-progress";
import { storyActFor } from "./story-act";
import { StorySlideFrame } from "./story-slide-frame";
import type { StoryActions, StorySlide } from "./story.types";
import { usePrefersReducedMotion, useStoryPlayer } from "./use-story-player";
import { useStoryAudio } from "./use-story-audio";
import "./story.css";

type StoryPlayerProps = {
  slides: StorySlide[];
  year: number;
  initialSlideId?: string;
  reducedMotion?: boolean;
  onSlideChange?: (slide: StorySlide) => void;
  onShare?: () => void;
  onExit: () => void;
  renderSlide: (slide: StorySlide, actions: StoryActions) => ReactNode;
};

export const StoryPlayer = ({
  slides,
  year,
  initialSlideId,
  reducedMotion,
  onSlideChange,
  onShare,
  onExit,
  renderSlide,
}: StoryPlayerProps) => {
  const { t } = useTranslation();
  const prefersReducedMotion = usePrefersReducedMotion();
  const reduced = reducedMotion ?? prefersReducedMotion;
  const player = useStoryPlayer({
    slides,
    initialSlideId,
    reducedMotion: reduced,
    onSlideChange,
  });
  const {
    index,
    current,
    progress,
    isPlaying,
    isPaused,
    begin: beginPlayer,
    next: nextPlayer,
    previous: previousPlayer,
    goTo: goToPlayer,
    togglePause,
  } = player;
  const { isMuted, toggleMuted, start: startAudio } = useStoryAudio(storyActFor(current.kind));
  const cardRef = useRef<HTMLDivElement>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);

  const begin = useCallback(() => {
    startAudio();
    beginPlayer();
  }, [beginPlayer, startAudio]);
  const next = useCallback(() => {
    startAudio();
    nextPlayer();
  }, [nextPlayer, startAudio]);
  const previous = useCallback(() => {
    startAudio();
    previousPlayer();
  }, [previousPlayer, startAudio]);
  const goTo = useCallback(
    (target: number) => {
      startAudio();
      goToPlayer(target);
    },
    [goToPlayer, startAudio],
  );
  const replay = useCallback(() => {
    startAudio();
    goToPlayer(0);
  }, [goToPlayer, startAudio]);
  const share = useCallback(() => onShare?.(), [onShare]);
  const toggleMute = useCallback(() => {
    const wasMuted = isMuted;
    toggleMuted();
    if (wasMuted && isPlaying) startAudio();
  }, [isMuted, isPlaying, startAudio, toggleMuted]);
  const actions = useMemo<StoryActions>(
    () => ({ begin, next, previous, togglePause, share, replay, isPaused, reducedMotion: reduced }),
    [begin, isPaused, next, previous, reduced, replay, share, togglePause],
  );

  const content = useMemo(
    () => renderSlide(current, actions),
    [actions, current, renderSlide],
  );

  useEffect(() => {
    cardRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select")) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        next();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        previous();
      } else if (event.key === " ") {
        event.preventDefault();
        togglePause();
      } else if (event.key === "Escape") {
        event.preventDefault();
        onExit();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [next, onExit, previous, togglePause]);

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target instanceof Element && event.target.closest("button, a, [data-story-control]")) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    if (x < rect.width * 0.3) previous();
    else next();
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.target instanceof Element && event.target.closest("button, a, [data-story-control]")) return;
    pointerStart.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next();
      else previous();
    }
  };

  return (
    <div className="recap-stage">
      <FocusLock autoFocus={false} returnFocus>
        <div
          className="recap-card"
          ref={cardRef}
          tabIndex={-1}
          role="region"
          aria-roledescription={t("yearReviewStory.player.carouselRole")}
          aria-label={t("yearReviewStory.player.carouselLabel")}
          data-testid="story-stage"
        >
        <div className="recap-grain" aria-hidden />
        <StoryProgress slides={slides} index={index} progress={progress} onJump={goTo} />
        <StoryControls
          year={year}
          isPaused={isPaused || !isPlaying}
          isMuted={isMuted}
          onPause={togglePause}
          onToggleMute={toggleMute}
          onExit={onExit}
        />
        <div
          className="recap-deck"
          data-testid="story-deck"
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          <StorySlideFrame key={current.id} slide={current}>
            {content}
          </StorySlideFrame>
        </div>
        <p className="recap-hint">{t("yearReviewStory.player.hint")}</p>
        <p className="sr-only" aria-live="polite">
          {t("yearReviewStory.player.slideProgress", {
            index: index + 1,
            total: slides.length,
            label: t(current.labelKey),
          })}
        </p>
        </div>
      </FocusLock>
    </div>
  );
};
