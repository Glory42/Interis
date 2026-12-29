import { useTranslation } from "react-i18next";
import { formatCount } from "../interis-wrap-model";
import type { WordsSlide as WordsSlideData } from "./story.types";

type WordsSlideProps = {
  slide: WordsSlideData;
};

export const WordsSlide = ({ slide }: WordsSlideProps) => {
  const { t } = useTranslation();
  const review = slide.mostLiked;

  return (
    <div className="recap-words">
      <div className="recap-words-copy">
        <p className="recap-kicker recap-kicker-like">{t("interisWrapStory.slides.words")}</p>
        <h2 className="recap-statement">
          {slide.count === 1
            ? t("interisWrapStory.words.titleOne", { formatted: formatCount(slide.count) })
            : t("interisWrapStory.words.titleMany", { formatted: formatCount(slide.count) })}
        </h2>
        {review ? (
          <figure className="recap-quote">
            <blockquote>
              {review.containsSpoilers
                ? t("interisWrapStory.words.containsSpoilers")
                : t("interisWrapStory.words.quote", { excerpt: review.excerpt })}
            </blockquote>
            <figcaption>
              {review.likeCount === 1
                ? t("interisWrapStory.words.captionOne", {
                    formatted: formatCount(review.likeCount),
                    title: review.mediaTitle,
                  })
                : t("interisWrapStory.words.captionMany", {
                    formatted: formatCount(review.likeCount),
                    title: review.mediaTitle,
                  })}
            </figcaption>
          </figure>
        ) : null}
      </div>
      <div className="recap-words-stats">
        <div>
          <b>{formatCount(slide.listsCreated)}</b>
          <span>{t("interisWrapStory.words.lists")}</span>
        </div>
        <div>
          <b>{formatCount(slide.newFollowers)}</b>
          <span>{t("interisWrapStory.words.newFollowers")}</span>
        </div>
        <div>
          <b>{formatCount(slide.count)}</b>
          <span>{t("interisWrapStory.words.reviews")}</span>
        </div>
      </div>
    </div>
  );
};
