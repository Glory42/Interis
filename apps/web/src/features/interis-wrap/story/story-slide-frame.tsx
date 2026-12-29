import { useTranslation } from "react-i18next";
import type { ReactNode } from "react";
import type { StoryDirection } from "./use-story-player";
import type { StorySlide } from "./story.types";

type StorySlideFrameProps = {
  slide: StorySlide;
  direction?: StoryDirection;
  children: ReactNode;
};

export const StorySlideFrame = ({
  slide,
  direction = "jump",
  children,
}: StorySlideFrameProps) => {
  const { t } = useTranslation();
  return (
    <section
      className="recap-slide"
      role="group"
      aria-roledescription={t("interisWrapStory.player.slideRole")}
      aria-label={t(slide.labelKey)}
      data-slide-id={slide.id}
      data-slide-kind={slide.kind}
      data-direction={direction}
    >
      {children}
    </section>
  );
};
