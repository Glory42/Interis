import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import { formatCount, formatRating } from "../year-review-model";
import type { SpotlightSlide as SpotlightSlideData } from "./story.types";
import { StoryPoster } from "./story-poster";
import { StoryTitleLink } from "./story-title-link";

type SpotlightSlideProps = {
  slide: SpotlightSlideData;
  username: string;
};

export const SpotlightSlide = ({ slide, username }: SpotlightSlideProps) => {
  const { t } = useTranslation();
  const title = slide.title;
  const still = tmdbImageUrl(title.backdropPath ?? title.posterPath, "w780");
  const score = title.rating === null ? null : formatRating(title.rating);
  const review = title.review;
  const kind =
    title.mediaType === "movie"
      ? t("yearReviewStory.spotlight.feature")
      : t("yearReviewStory.spotlight.series");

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
        <p className="recap-kicker recap-kicker-film">{t("yearReviewStory.slides.spotlight")}</p>
        <StoryTitleLink title={title} className="recap-spotlight-link">
          <StoryPoster title={title} size="hero" priority />
        </StoryTitleLink>
        <StoryTitleLink title={title} className="recap-spotlight-title">
          {title.title}
        </StoryTitleLink>
        <div className="recap-spotlight-facts">
          {score ? (
            <p className="recap-spotlight-rating">
              {score} <span>{t("yearReviewStory.spotlight.ratingSuffix")}</span>
            </p>
          ) : null}
          <span className="recap-spotlight-fact">{kind}</span>
          {title.releaseYear ? (
            <span className="recap-spotlight-fact">{title.releaseYear}</span>
          ) : null}
          {title.logCount > 1 ? (
            <span className="recap-spotlight-fact">
              {t("yearReviewStory.spotlight.logs", { formatted: formatCount(title.logCount) })}
            </span>
          ) : null}
        </div>
        {review ? (
          review.containsSpoilers ? (
            <Link
              to="/reviews/$username/$reviewId"
              params={{ username, reviewId: review.id }}
              className="recap-text-link"
            >
              {t("yearReviewStory.spotlight.spoilersLink")}
            </Link>
          ) : (
            <figure className="recap-spotlight-quote-card">
              <blockquote className="recap-serif">
                {t("yearReviewStory.spotlight.quote", { excerpt: review.excerpt })}
              </blockquote>
              <figcaption>{t("yearReviewStory.spotlight.quoteCaption")}</figcaption>
            </figure>
          )
        ) : null}
      </div>
    </div>
  );
};
