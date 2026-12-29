import { memo } from "react";
import { useTranslation } from "react-i18next";
import type { StorySlide } from "./story.types";

type StoryProgressProps = {
  slides: StorySlide[];
  index: number;
  progress: number;
  onJump: (index: number) => void;
};

export const StoryProgress = memo(({ slides, index, progress, onJump }: StoryProgressProps) => {
  const { t } = useTranslation();
  return (
    <div className="recap-progress" role="tablist" aria-label={t("interisWrapStory.progress.label")}>
      {slides.map((slide, i) => (
        <button
          key={slide.id}
          type="button"
          role="tab"
          aria-selected={i === index}
          aria-label={t("interisWrapStory.progress.goToCard", {
            index: i + 1,
            label: t(slide.labelKey),
          })}
          className="recap-seg"
          data-story-control
          onClick={() => onJump(i)}
        >
          <i style={{ width: i < index ? "100%" : i === index ? `${progress * 100}%` : "0%" }} />
        </button>
      ))}
    </div>
  );
});

StoryProgress.displayName = "StoryProgress";
