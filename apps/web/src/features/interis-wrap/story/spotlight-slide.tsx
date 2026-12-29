import { useTranslation } from "react-i18next";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import { formatCount, formatRating } from "../interis-wrap-model";
import type { SpotlightSlide as SpotlightSlideData } from "./story.types";
import { StoryPoster } from "./story-poster";

type SpotlightSlideProps = {
  slide: SpotlightSlideData;
};

export const SpotlightSlide = ({ slide }: SpotlightSlideProps) => {
  const { t } = useTranslation();
  const title = slide.title;
  const still = tmdbImageUrl(title.backdropPath ?? title.posterPath, "w780");
  const score = title.rating === null ? null : formatRating(title.rating);
  const review = title.review;
  const kind =
    title.mediaType === "movie"
      ? t("interisWrapStory.spotlight.feature")
      : t("interisWrapStory.spotlight.series");

  return (
    <div className="recap-spotlight">
      {still ? (
        <div
          className="recap-spotlight-bg"
          style={{ backgroundImage: `url(${still})` }}
          aria-hidden
        />
      ) : null}
      <div className="recap-spotlight-beam" aria-hidden />
      <div className="recap-spotlight-scrim" />
      <div className="recap-spotlight-body">
        <div className="recap-spotlight-poster">
          <div className="recap-spotlight-link">
            <StoryPoster title={title} size="hero" priority />
          </div>
        </div>
        <div className="recap-spotlight-copy">
          <p className="recap-kicker recap-kicker-film">{t("interisWrapStory.slides.spotlight")}</p>
          <p className="recap-spotlight-title">{title.title}</p>
          <div className="recap-spotlight-facts">
            {score ? (
              <p className="recap-spotlight-rating">
                {score} <span>{t("interisWrapStory.spotlight.ratingSuffix")}</span>
              </p>
            ) : null}
            <span className="recap-spotlight-fact">{kind}</span>
            {title.releaseYear ? (
              <span className="recap-spotlight-fact">{title.releaseYear}</span>
            ) : null}
            {title.logCount > 1 ? (
              <span className="recap-spotlight-fact">
                {t("interisWrapStory.spotlight.logs", { formatted: formatCount(title.logCount) })}
              </span>
            ) : null}
          </div>
          {review ? (
            review.containsSpoilers ? (
              <p className="recap-body-copy">
                {t("interisWrapStory.spotlight.spoilersNote")}
              </p>
            ) : (
              <figure className="recap-spotlight-quote-card">
                <blockquote className="recap-serif">
                  {t("interisWrapStory.spotlight.quote", { excerpt: review.excerpt })}
                </blockquote>
                <figcaption>{t("interisWrapStory.spotlight.quoteCaption")}</figcaption>
              </figure>
            )
          ) : null}
        </div>
      </div>
    </div>
  );
};
