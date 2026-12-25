import { useTranslation } from "react-i18next";
import type { ReactNode } from "react";
import type { StorySlide } from "./story.types";

type StorySlideFrameProps = {
  slide: StorySlide;
  children: ReactNode;
};

export const StorySlideFrame = ({ slide, children }: StorySlideFrameProps) => {
  const { t } = useTranslation();
  return (
    <section
      className="recap-slide"
      role="group"
      aria-roledescription={t("yearReviewStory.player.slideRole")}
      aria-label={t(slide.labelKey)}
      data-slide-id={slide.id}
    >
      {children}
    </section>
  );
};
