import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { formatCount } from "../year-review-model";
import type { WordsSlide as WordsSlideData } from "./story.types";

type WordsSlideProps = {
  slide: WordsSlideData;
  username: string;
};

export const WordsSlide = ({ slide, username }: WordsSlideProps) => {
  const { t } = useTranslation();
  const review = slide.mostLiked;

  return (
    <div className="recap-words">
      <p className="recap-kicker recap-kicker-like">{t("yearReviewStory.slides.words")}</p>
      <h2 className="recap-statement">
        {slide.count === 1
          ? t("yearReviewStory.words.titleOne", { formatted: formatCount(slide.count) })
          : t("yearReviewStory.words.titleMany", { formatted: formatCount(slide.count) })}
      </h2>
      {review ? (
        <figure className="recap-quote">
          <blockquote>
            {review.containsSpoilers
              ? t("yearReviewStory.words.containsSpoilers")
              : t("yearReviewStory.words.quote", { excerpt: review.excerpt })}
          </blockquote>
          <figcaption>
            {review.likeCount === 1
              ? t("yearReviewStory.words.captionOne", {
                  formatted: formatCount(review.likeCount),
                  title: review.mediaTitle,
                })
              : t("yearReviewStory.words.captionMany", {
                  formatted: formatCount(review.likeCount),
                  title: review.mediaTitle,
                })}
          </figcaption>
          <Link
            to="/reviews/$username/$reviewId"
            params={{ username, reviewId: review.id }}
            className="recap-text-link"
          >
            {t("yearReviewStory.words.readReview")}
          </Link>
        </figure>
      ) : null}
      <div className="recap-words-stats">
        <div>
          <b>{formatCount(slide.listsCreated)}</b>
          <span>{t("yearReviewStory.words.lists")}</span>
        </div>
        <div>
          <b>{formatCount(slide.newFollowers)}</b>
          <span>{t("yearReviewStory.words.newFollowers")}</span>
        </div>
        <div>
          <b>{formatCount(slide.count)}</b>
          <span>{t("yearReviewStory.words.reviews")}</span>
        </div>
      </div>
    </div>
  );
};
