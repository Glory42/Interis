import { useEffect, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { formatNumber, formatOneDecimal } from "@/lib/format-locale";
import { StoryPosterStrip } from "./story-poster-strip";
import type { StoryActions, VolumeSlide as VolumeSlideData } from "./story.types";

const useCountUp = (target: number, reduced: boolean) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced, target]);

  return reduced ? target : value;
};

type VolumeSlideProps = {
  slide: VolumeSlideData;
  actions: StoryActions;
  posterPaths?: string[];
};

export const VolumeSlide = ({ slide, actions, posterPaths = [] }: VolumeSlideProps) => {
  const { t } = useTranslation();
  const hours = slide.totals.hoursWatched;
  const value = useCountUp(hours, actions.reducedMotion);
  const days = formatOneDecimal(hours / 24);
  const previous = slide.previousYear;
  let comparison: string | null = null;
  if (previous && previous.hoursWatched > 0 && hours !== previous.hoursWatched) {
    const diff = Math.round(((hours - previous.hoursWatched) / previous.hoursWatched) * 100);
    comparison = t("interisWrapStory.volume.comparison", {
      arrow: diff > 0 ? "↑" : "↓",
      percent: formatNumber(Math.abs(diff) / 100, {
        style: "percent",
        maximumFractionDigits: 0,
      }),
      year: slide.year - 1,
    });
  }

  return (
    <div className="recap-volume">
      <div className="recap-volume-copy">
        <p className="recap-kicker recap-kicker-film">{t("interisWrapStory.slides.volume")}</p>
        <div className="recap-big-number" data-digits={String(hours).length}>
          <span>{formatNumber(value)}</span>
          <em>{t("interisWrapStory.volume.hours")}</em>
        </div>
        <div className="recap-volume-rule" aria-hidden />
        <p className="recap-statement recap-volume-statement">
          {slide.isPartialYear ? (
            <Trans
              i18nKey="interisWrapStory.volume.statementPartial"
              values={{ days }}
              components={{ b: <b /> }}
            />
          ) : (
            <Trans
              i18nKey="interisWrapStory.volume.statement"
              values={{ days }}
              components={{ b: <b /> }}
            />
          )}
        </p>
        <div className="recap-stat-row">
          <div className="film">
            <b>{formatNumber(slide.totals.films)}</b>
            <span>{t("interisWrapStory.volume.films")}</span>
          </div>
          <div className="series">
            <b>{formatNumber(slide.totals.series)}</b>
            <span>{t("interisWrapStory.volume.series")}</span>
          </div>
          <div>
            <b>{formatNumber(slide.totals.episodes)}</b>
            <span>{t("interisWrapStory.volume.episodes")}</span>
          </div>
        </div>
        {comparison ? <p className="recap-pill">{comparison}</p> : null}
      </div>
      <StoryPosterStrip posterPaths={posterPaths} />
    </div>
  );
};
