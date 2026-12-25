import { useEffect, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { formatNumber } from "@/lib/format-locale";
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
  const days = formatNumber(hours / 24, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const previous = slide.previousYear;
  let comparison: string | null = null;
  if (previous && previous.hoursWatched > 0 && hours !== previous.hoursWatched) {
    const diff = Math.round(((hours - previous.hoursWatched) / previous.hoursWatched) * 100);
    comparison = t("yearReviewStory.volume.comparison", {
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
      <p className="recap-kicker recap-kicker-film">{t("yearReviewStory.slides.volume")}</p>
      <div className="recap-big-number" data-digits={String(hours).length}>
        <span>{formatNumber(value)}</span>
        <em>{t("yearReviewStory.volume.hours")}</em>
      </div>
      <div className="recap-volume-rule" aria-hidden />
      <p className="recap-statement recap-volume-statement">
        {slide.isPartialYear ? (
          <Trans
            i18nKey="yearReviewStory.volume.statementPartial"
            values={{ days }}
            components={{ b: <b /> }}
          />
        ) : (
          <Trans
            i18nKey="yearReviewStory.volume.statement"
            values={{ days }}
            components={{ b: <b /> }}
          />
        )}
      </p>
      <div className="recap-stat-row">
        <div className="film">
          <b>{formatNumber(slide.totals.films)}</b>
          <span>{t("yearReviewStory.volume.films")}</span>
        </div>
        <div className="series">
          <b>{formatNumber(slide.totals.series)}</b>
          <span>{t("yearReviewStory.volume.series")}</span>
        </div>
        <div>
          <b>{formatNumber(slide.totals.episodes)}</b>
          <span>{t("yearReviewStory.volume.episodes")}</span>
        </div>
      </div>
      {comparison ? <p className="recap-pill">{comparison}</p> : null}
      <StoryPosterStrip posterPaths={posterPaths} />
    </div>
  );
};
