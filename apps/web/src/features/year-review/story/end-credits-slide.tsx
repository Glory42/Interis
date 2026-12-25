import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { formatCount } from "../year-review-model";
import type { EndSlide as EndSlideData } from "./story.types";

type EndCreditsSlideProps = {
  slide: EndSlideData;
  username: string;
  year: number;
  isOwner: boolean;
  isLoggedIn: boolean;
  onShare: () => void;
  onReplay: () => void;
};

export const EndCreditsSlide = ({
  slide,
  username,
  year,
  isOwner,
  isLoggedIn,
  onShare,
  onReplay,
}: EndCreditsSlideProps) => {
  const { t } = useTranslation();
  const goal = (() => {
    const value = slide.goal;
    if (!value) return null;
    const parts: string[] = [];
    if (value.targetFilms !== null) {
      parts.push(
        t("yearReviewStory.end.goalFilms", {
          watched: formatCount(value.filmsWatched),
          target: formatCount(value.targetFilms),
        }),
      );
    }
    if (value.targetSeries !== null) {
      parts.push(
        t("yearReviewStory.end.goalSeries", {
          watched: formatCount(value.seriesWatched),
          target: formatCount(value.targetSeries),
        }),
      );
    }
    return parts.length > 0 ? parts.join(" · ") : null;
  })();

  return (
    <div className="recap-end">
      <p className="recap-kicker">{t("yearReviewStory.slides.end")}</p>
      <h2 className="recap-statement recap-end-title">{t("yearReviewStory.end.title")}</h2>
      <div className="recap-credits">
        <div>
          <span>{t("yearReviewStory.end.films")}</span>
          <i />
          <b>{formatCount(slide.totals.films)}</b>
        </div>
        <div>
          <span>{t("yearReviewStory.end.series")}</span>
          <i />
          <b>{formatCount(slide.totals.series)}</b>
        </div>
        <div>
          <span>{t("yearReviewStory.end.episodes")}</span>
          <i />
          <b>{formatCount(slide.totals.episodes)}</b>
        </div>
        <div>
          <span>{t("yearReviewStory.end.hours")}</span>
          <i />
          <b>{formatCount(slide.totals.hoursWatched)}</b>
        </div>
        {goal ? (
          <div>
            <span>{t("yearReviewStory.end.goal")}</span>
            <i />
            <b>{goal}</b>
          </div>
        ) : null}
      </div>
      <p className="recap-serif recap-end-line">
        {slide.isPartialYear
          ? t("yearReviewStory.end.partialLine")
          : t("yearReviewStory.end.seeYou", { year: year + 1 })}
      </p>
      <div className="recap-end-actions">
        <button type="button" className="recap-primary" data-story-control onClick={onShare}>
          {t("yearReviewStory.end.share")}
        </button>
        {isOwner ? (
          <>
            <Link
              to="/profile/$username/year/$year"
              params={{ username, year: String(year) }}
              className="recap-secondary"
            >
              {t("yearReviewStory.end.breakdown")}
            </Link>
            <Link to="/movies" className="recap-secondary">
              {t("yearReviewStory.actions.logFilm")}
            </Link>
          </>
        ) : isLoggedIn ? (
          <Link to="/profile/$username" params={{ username }} className="recap-secondary">
            {t("yearReviewStory.end.backToProfile")}
          </Link>
        ) : (
          <Link to="/" className="recap-secondary">
            {t("yearReviewStory.actions.startJournal")}
          </Link>
        )}
        <button type="button" className="recap-secondary" data-story-control onClick={onReplay}>
          {t("yearReviewStory.end.replay")}
        </button>
      </div>
    </div>
  );
};
