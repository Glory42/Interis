import { useTranslation } from "react-i18next";
import { formatCount } from "../interis-wrap-model";
import type { DirectorSlide as DirectorSlideData } from "./story.types";
import { StoryPoster } from "./story-poster";

export const DirectorSlide = ({ slide }: { slide: DirectorSlideData }) => {
  const { t } = useTranslation();
  return (
    <div className="recap-director">
      <p className="recap-kicker recap-kicker-film">{t("interisWrapStory.slides.director")}</p>
      <h2 className="recap-director-name">{slide.director.director}</h2>
      <p className="recap-director-count">
        <b>{formatCount(slide.director.count)}</b>
        <span>{t("interisWrapStory.director.filmsThisYear")}</span>
      </p>
      <div className="recap-director-strip">
        {slide.titles.slice(0, 3).map((title) => (
          <div
            key={`${title.mediaType}:${title.tmdbId}`}
            className="recap-director-item"
          >
            <StoryPoster title={title} size="grid" />
          </div>
        ))}
      </div>
      <p className="recap-serif recap-director-line">
        {slide.director.count >= 3
          ? t("interisWrapStory.director.retrospective")
          : t("interisWrapStory.director.doubleBill")}
      </p>
    </div>
  );
};
