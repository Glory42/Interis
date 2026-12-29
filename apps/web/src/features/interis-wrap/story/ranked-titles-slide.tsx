import { useTranslation } from "react-i18next";
import { formatCount, formatRating } from "../interis-wrap-model";
import type { RankedTitlesSlide as RankedTitlesSlideData } from "./story.types";
import { StoryPoster } from "./story-poster";

type RankedTitlesSlideProps = {
  slide: RankedTitlesSlideData;
};

export const RankedTitlesSlide = ({ slide }: RankedTitlesSlideProps) => {
  const { t } = useTranslation();
  const [hero, ...rest] = slide.titles;
  if (!hero) return null;

  const heading =
    slide.scope === "series"
      ? t("interisWrapStory.ranked.headingSeries")
      : slide.scope === "mixed"
        ? t("interisWrapStory.ranked.headingMixed")
        : t("interisWrapStory.ranked.headingFilms");
  const kicker =
    slide.scope === "series"
      ? t("interisWrapStory.ranked.kickerSeries")
      : slide.scope === "mixed"
        ? t("interisWrapStory.ranked.kickerMixed")
        : t("interisWrapStory.ranked.kickerFilms");
  const unit =
    slide.scope === "series"
      ? t("interisWrapStory.ranked.unitSeries")
      : slide.scope === "mixed"
        ? t("interisWrapStory.ranked.unitMixed")
        : t("interisWrapStory.ranked.unitFilms");
  const scoreOf = (title: RankedTitlesSlideData["titles"][number]) =>
    title.rating === null ? null : formatRating(title.rating);

  return (
    <div className="recap-ranked">
      <p
        className={`recap-kicker ${
          slide.scope === "series" ? "recap-kicker-series" : "recap-kicker-film"
        }`}
      >
        {kicker}
      </p>
      <h2 className="recap-statement">{heading}</h2>
      <div className="recap-ranked-layout">
        <div className="recap-ranked-hero">
          <StoryPoster title={hero} size="hero" priority />
          <span className="recap-ranked-meta">
            <b>1</b>
            <span className="recap-ranked-name">
              {hero.title}
              {hero.releaseYear ? <small>{hero.releaseYear}</small> : null}
            </span>
            {scoreOf(hero) ? <em>{scoreOf(hero)}</em> : null}
          </span>
        </div>
        {rest.length > 0 ? (
          <div className="recap-ranked-grid">
            {rest.slice(0, 4).map((title, index) => (
              <div
                key={`${title.mediaType}:${title.tmdbId}`}
                className="recap-ranked-item"
              >
                <StoryPoster title={title} size="grid" />
                <span className="recap-ranked-meta">
                  <b>{index + 2}</b>
                  <span className="recap-ranked-name">
                    {title.title}
                    {title.releaseYear ? <small>{title.releaseYear}</small> : null}
                  </span>
                  {scoreOf(title) ? <em>{scoreOf(title)}</em> : null}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <p className="recap-receipt">
        {t("interisWrapStory.ranked.receipt", {
          formatted: formatCount(slide.totalWatched),
          unit,
        })}
      </p>
    </div>
  );
};
