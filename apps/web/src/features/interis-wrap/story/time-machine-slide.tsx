import { useTranslation } from "react-i18next";
import { formatNumber } from "@/lib/format-locale";
import { formatShortDecade } from "../interis-wrap-model";
import type { TimeMachineSlide as TimeMachineSlideData } from "./story.types";

const barHeight = (count: number, max: number) => `${Math.round((count / Math.max(max, 1)) * 82)}%`;

export const TimeMachineSlide = ({ slide }: { slide: TimeMachineSlideData }) => {
  const { t } = useTranslation();
  if (slide.decades.length === 0) return null;
  const max = Math.max(...slide.decades.map((decade) => decade.count), 1);
  const hot = slide.decades.reduce((best, decade) => (decade.count > best.count ? decade : best));
  const age = formatNumber(slide.viewingAge, { useGrouping: false });
  const pre1980 = formatNumber(slide.pre1980Share, {
    style: "percent",
    maximumFractionDigits: 0,
  });

  return (
    <div className="recap-time">
      <p className="recap-kicker recap-kicker-film">{t("interisWrapStory.slides.timeMachine")}</p>
      <div className="recap-age">
        <span>{age}</span>
        <em>{t("interisWrapStory.timeMachine.viewingAge")}</em>
      </div>
      <h2 className="recap-statement">
        {t("interisWrapStory.timeMachine.title", { age })}
      </h2>
      <p className="recap-body-copy">
        {t("interisWrapStory.timeMachine.body", { percent: pre1980 })}
      </p>
      <div className="recap-decades" aria-hidden>
        {slide.decades.map((decade, index) => (
          <div
            key={decade.decade}
            className={
              decade.decade === hot.decade ? "recap-decade recap-decade-hot" : "recap-decade"
            }
          >
            <i
              className="recap-bar"
              style={{ height: barHeight(decade.count, max), animationDelay: `${index * 50}ms` }}
            />
            <em>{formatShortDecade(decade.decade)}</em>
          </div>
        ))}
      </div>
      <p className="recap-serif recap-time-foot">
        {t("interisWrapStory.timeMachine.foot", { percent: pre1980 })}
      </p>
    </div>
  );
};
