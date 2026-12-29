import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import FocusLock from "react-focus-lock";
import type { MouseEvent, PointerEvent, ReactNode } from "react";
import { StoryControls, StoryTransport } from "./story-controls";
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
  personaId?: string | null;
  initialSlideId?: string;
  reducedMotion?: boolean;
  onSlideChange?: (slide: StorySlide) => void;
  onShare?: () => void;
  onExit: () => void;
  renderSlide: (slide: StorySlide, actions: StoryActions) => ReactNode;
};

const INTERACTIVE_SELECTOR =
  "button, a, input, textarea, select, [data-story-control], [role='dialog']";

const isInteractiveTarget = (target: EventTarget | null) =>
  target instanceof Element && target.closest(INTERACTIVE_SELECTOR) !== null;

export const StoryPlayer = ({
  slides,
  year,
  personaId,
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
    direction,
    isPlaying,
    isPaused,
    begin: beginPlayer,
    next: nextPlayer,
    previous: previousPlayer,
    goTo: goToPlayer,
    togglePause,
  } = player;
  const lastIndex = Math.max(0, slides.length - 1);
  const isPausedNow = isPaused || !isPlaying;
  const { isMuted, toggleMuted, start: startAudio } = useStoryAudio(storyActFor(current.kind), personaId);
  const cardRef = useRef<HTMLDivElement>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);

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
  const togglePlayback = useCallback(() => {
    startAudio();
    togglePause();
  }, [startAudio, togglePause]);
  const handleBack = useCallback(() => {
    if (index === 0) {
      onExit();
      return;
    }
    previous();
  }, [index, onExit, previous]);
  const share = useCallback(() => onShare?.(), [onShare]);
  const toggleMute = useCallback(() => {
    const wasMuted = isMuted;
    toggleMuted();
    if (wasMuted && isPlaying) startAudio();
  }, [isMuted, isPlaying, startAudio, toggleMuted]);
  const actions = useMemo<StoryActions>(
    () => ({
      begin,
      next,
      previous,
      togglePause: togglePlayback,
      share,
      replay,
      isPaused: isPausedNow,
      reducedMotion: reduced,
    }),
    [
      begin,
      isPausedNow,
      next,
      previous,
      reduced,
      replay,
      share,
      togglePlayback,
    ],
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
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("input, textarea, select, [role='dialog']")
      ) {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        event.stopPropagation();
        next();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        event.stopPropagation();
        previous();
      } else if (event.key === " ") {
        if (document.activeElement?.closest(INTERACTIVE_SELECTOR)) return;
        event.preventDefault();
        event.stopPropagation();
        togglePlayback();
      } else if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onExit();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [next, onExit, previous, togglePlayback]);

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (isInteractiveTarget(event.target)) return;
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    if (x < rect.width * 0.32) previous();
    else next();
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (isInteractiveTarget(event.target)) {
      pointerStart.current = null;
      return;
    }
    suppressClick.current = false;
    pointerStart.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      suppressClick.current = true;
      if (dx < 0) next();
      else previous();
      return;
    }
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) suppressClick.current = true;
  };

  const handlePointerCancel = () => {
    pointerStart.current = null;
  };

  return (
    <div className="recap-stage">
      <FocusLock autoFocus={false} returnFocus>
        <div
          className="recap-card"
          ref={cardRef}
          tabIndex={-1}
          role="region"
          aria-roledescription={t("interisWrapStory.player.carouselRole")}
          aria-label={t("interisWrapStory.player.carouselLabel")}
          data-slide-id={current.id}
          data-slide-kind={current.kind}
          data-testid="story-stage"
        >
          <div className="recap-grain" aria-hidden />
          <StoryProgress slides={slides} index={index} progress={progress} onJump={goTo} />
          <StoryControls
            year={year}
            isMuted={isMuted}
            onToggleMute={toggleMute}
            onExit={onExit}
          />
          <div
            className="recap-deck"
            data-testid="story-deck"
            onClick={handleClick}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
          >
            <StorySlideFrame key={current.id} slide={current} direction={direction}>
              {content}
            </StorySlideFrame>
          </div>
          <StoryTransport
            index={index}
            lastIndex={lastIndex}
            progress={progress}
            isPaused={isPausedNow}
            onBack={handleBack}
            onTogglePlay={togglePlayback}
            onNext={next}
            onReplay={replay}
          />
          <p className="recap-hint">{t("interisWrapStory.player.hint")}</p>
          <p className="sr-only" aria-live="polite">
            {t("interisWrapStory.player.slideProgress", {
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
