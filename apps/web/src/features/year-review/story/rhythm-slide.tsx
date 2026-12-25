import { useTranslation } from "react-i18next";
import {
  formatCount,
  formatDay,
  monthInitial,
  monthName,
} from "../year-review-model";
import type { RhythmSlide as RhythmSlideData } from "./story.types";

const barHeight = (count: number, max: number) => `${Math.round((count / Math.max(max, 1)) * 82)}%`;

export const RhythmSlide = ({ slide }: { slide: RhythmSlideData }) => {
  const { t } = useTranslation();
  const max = Math.max(...slide.months.map((month) => month.count), 1);
  const busiest = slide.busiestMonth;
  const title = busiest
    ? t("yearReviewStory.rhythm.title", { month: monthName(busiest.month) })
    : t("yearReviewStory.rhythm.fallbackTitle");

  return (
    <div className="recap-rhythm">
      <p className="recap-kicker recap-kicker-film">{t("yearReviewStory.slides.rhythm")}</p>
      <h2 className="recap-statement">{title}</h2>
      <div className="recap-months" aria-hidden>
        {slide.months.map((month, index) => (
          <div
            key={month.month}
            className={busiest?.month === month.month ? "recap-month recap-month-hot" : "recap-month"}
          >
            <i
              className="recap-bar"
              style={{ height: barHeight(month.count, max), animationDelay: `${index * 35}ms` }}
            />
            <em>{monthInitial(month.month)}</em>
          </div>
        ))}
      </div>
      <div className="recap-rhythm-stats">
        {slide.longestStreak ? (
          <div>
            <b>
              {slide.longestStreak.days === 1
                ? t("yearReview.counts.dayOne", {
                    formatted: formatCount(slide.longestStreak.days),
                  })
                : t("yearReview.counts.dayMany", {
                    formatted: formatCount(slide.longestStreak.days),
                  })}
            </b>
            <span>{t("yearReviewStory.rhythm.streak")}</span>
          </div>
        ) : null}
        {slide.busiestDay ? (
          <div>
            <b>{formatCount(slide.busiestDay.count)}</b>
            <span>
              {t("yearReviewStory.rhythm.busiestDay", {
                unit:
                  slide.busiestDay.count === 1
                    ? t("yearReviewStory.rhythm.filmOne")
                    : t("yearReviewStory.rhythm.filmMany"),
                day: formatDay(slide.busiestDay.day),
              })}
            </span>
          </div>
        ) : null}
      </div>
      {slide.longestStreak ? (
        <p className="recap-receipt">
          {`${formatDay(slide.longestStreak.start)} – ${formatDay(slide.longestStreak.end)}`}
        </p>
      ) : null}
    </div>
  );
};
