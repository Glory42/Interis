import { useTranslation } from "react-i18next";
import type { CoverSlide as CoverSlideData, StoryActions } from "./story.types";
import { StoryPosterPath } from "./story-poster";

type CoverSlideProps = {
  slide: CoverSlideData;
  actions: StoryActions;
};

export const CoverSlide = ({ slide, actions }: CoverSlideProps) => {
  const { t } = useTranslation();
  const posters = slide.posterPaths.slice(0, 18);
  return (
    <div className="recap-cover">
      {posters.length > 0 ? (
        <div className="recap-cover-wall" aria-hidden>
          {posters.map((path, index) => (
            <StoryPosterPath key={`${path}-${index}`} path={path} priority={index < 8} />
          ))}
        </div>
      ) : null}
      <div className="recap-cover-scrim" />
      <div className="recap-cover-body">
        <p className="recap-kicker recap-kicker-film">{t("interisWrapStory.cover.presents")}</p>
        <h1 className="recap-cover-title">
          {slide.depth === "thin"
            ? t("interisWrapStory.cover.titleThin")
            : t("interisWrapStory.cover.titleFull")}
        </h1>
        <p className="recap-serif">
          {slide.isPartialYear
            ? t("interisWrapStory.cover.screeningPartial", {
                name: slide.user.displayName,
                year: slide.year,
              })
            : t("interisWrapStory.cover.screening", {
                name: slide.user.displayName,
                year: slide.year,
              })}
        </p>
        <button type="button" className="recap-primary" data-story-control onClick={actions.begin}>
          {t("interisWrapStory.cover.begin")}
        </button>
      </div>
      <div className="recap-leader" aria-hidden>
        <span>{slide.depth === "thin" ? "1" : "5"}</span>
      </div>
    </div>
  );
};
