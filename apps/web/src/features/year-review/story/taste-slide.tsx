import { useTranslation } from "react-i18next";
import { formatCount, formatRating } from "../year-review-model";
import type { TasteSlide as TasteSlideData } from "./story.types";

export const TasteSlide = ({ slide }: { slide: TasteSlideData }) => {
  const { t } = useTranslation();
  const { average, communityAverage, ratedLogs, highRatings, mostRewatched } = slide;
  const delta = average !== null && communityAverage !== null ? average - communityAverage : null;
  const title =
    average === null
      ? t("yearReviewStory.taste.goBack")
      : delta === null
        ? t("yearReviewStory.taste.haveNumber")
        : delta > 0.05
          ? t("yearReviewStory.taste.softTouch")
          : delta < -0.05
            ? t("yearReviewStory.taste.haveNotes")
            : t("yearReviewStory.taste.onTheMoney");

  return (
    <div className="recap-taste">
      <p className="recap-kicker recap-kicker-like">{t("yearReviewStory.slides.taste")}</p>
      <h2 className="recap-statement">{title}</h2>
      {average !== null || communityAverage !== null ? (
        <div className="recap-taste-compare">
          {average !== null ? (
            <div>
              <span>{formatRating(average)}</span>
              <em>{t("yearReviewStory.taste.you")}</em>
            </div>
          ) : null}
          {average !== null && communityAverage !== null ? (
            <span className="recap-vs">{t("yearReviewStory.taste.vs")}</span>
          ) : null}
          {communityAverage !== null ? (
            <div>
              <span className="recap-dim">{formatRating(communityAverage)}</span>
              <em>{t("yearReviewStory.taste.theRoom")}</em>
            </div>
          ) : null}
        </div>
      ) : null}
      {ratedLogs > 0 ? (
        <p className="recap-body-copy recap-taste-line">
          {highRatings === 1
            ? t("yearReviewStory.taste.highRatingsOne", {
                formatted: formatCount(highRatings),
              })
            : t("yearReviewStory.taste.highRatingsMany", {
                formatted: formatCount(highRatings),
              })}
        </p>
      ) : null}
      {mostRewatched ? (
        <div className="recap-rewatch">
          <span className="recap-kicker">{t("yearReviewStory.taste.mostRewatched")}</span>
          <b>{mostRewatched.title}</b>
          <em>{`×${formatCount(mostRewatched.logCount)}`}</em>
        </div>
      ) : null}
    </div>
  );
};
