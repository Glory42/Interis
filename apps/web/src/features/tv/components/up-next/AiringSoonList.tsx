import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import type { AiringSoonEpisode, UpNextResponse } from "@/features/tv/api";
import { getPosterUrl } from "@/features/media/tmdb-images";
import { SERIES_MODULE_STYLES } from "@/features/media/styles";
import { airDayLabel, airDayParts, episodeCode } from "./up-next-format";

const AiringSoonRow = memo(function AiringSoonRow({
  entry,
  withDivider,
}: {
  entry: AiringSoonEpisode;
  withDivider: boolean;
}) {
  const { t } = useTranslation();
  const { series, episode } = entry;
  return (
    <li
      className={
        withDivider
          ? "flex items-start gap-3.5 border-t border-[color:var(--line)] pt-[18px]"
          : "flex items-start gap-3.5"
      }
    >
      <img
        src={getPosterUrl(series.posterPath)}
        alt=""
        loading="lazy"
        className="aspect-2/3 w-[54px] shrink-0 rounded-[2px] bg-[color:var(--card)] object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <Link
            to="/serials/$tmdbId"
            params={{ tmdbId: String(series.tmdbId) }}
            className="text-sm leading-[1.3] font-semibold text-foreground hover:underline"
            viewTransition
          >
            {series.title}
          </Link>
          {entry.source === "watchlist" ? (
            <span className="mono-meta text-[8px] tracking-[0.08em] uppercase text-[color:var(--faint)]">
              {t("tvUpNext.watchlist")}
            </span>
          ) : null}
        </div>
        <p className="mt-[5px] text-[12.5px] leading-[1.5] text-muted-foreground">
          <span className="mono-meta" style={{ color: SERIES_MODULE_STYLES.accent }}>
            {episodeCode(episode)}
          </span>
          {` · ${episode.name}`}
        </p>
      </div>
    </li>
  );
});

type AiringSoonListProps = Pick<UpNextResponse, "airingSoon" | "today">;

// The next two weeks as a horizontal calendar rail: roomy day columns on a
// thin timeline, scrolling sideways when there are more days than fit.
export const AiringSoonList = ({ airingSoon, today }: AiringSoonListProps) => {
  useTranslation();

  return (
    <div className="relative">
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-3 border-t border-[color:var(--line)]" />
      <ol className="grid snap-x snap-proximity grid-flow-col auto-cols-[minmax(260px,80vw)] gap-[22px] overflow-x-auto pt-10 pb-1.5 [scrollbar-width:none] md:auto-cols-[minmax(260px,1fr)] md:gap-[26px] [&::-webkit-scrollbar]:hidden">
        {airingSoon.map((group) => {
          const parts = airDayParts(group.date, today);
          return (
            <li key={group.date} className="relative min-w-0 snap-start">
              <span
                aria-hidden
                className="absolute -top-8 left-0 size-[9px] rounded-full border-2"
                style={
                  parts.isSoon
                    ? { borderColor: SERIES_MODULE_STYLES.accent, background: SERIES_MODULE_STYLES.accent }
                    : { borderColor: "var(--line-strong)", background: "var(--bg)" }
                }
              />
              <section aria-label={airDayLabel(group.date, today)}>
                <header className="flex items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <span
                      className="font-display text-[33px] leading-none font-bold"
                      style={parts.isSoon ? { color: SERIES_MODULE_STYLES.accent } : undefined}
                    >
                      {parts.day}
                    </span>
                    <span className="mono-meta inline-flex items-baseline gap-1.5 text-[9.5px] leading-none tracking-[0.08em] uppercase text-muted-foreground">
                      <span>{parts.month}</span>
                      <span>{parts.weekday}</span>
                    </span>
                  </div>
                  <span
                    className="mono-meta shrink-0 text-[9px] font-medium tracking-[0.08em] whitespace-nowrap uppercase"
                    style={{ color: parts.isSoon ? SERIES_MODULE_STYLES.accent : "var(--faint)" }}
                  >
                    {parts.relative}
                  </span>
                </header>
                <ul className="mt-[22px] flex flex-col gap-[18px]">
                  {group.episodes.map((entry, index) => (
                    <AiringSoonRow
                      key={`${entry.series.tmdbId}:${entry.episode.seasonNumber}:${entry.episode.episodeNumber}`}
                      entry={entry}
                      withDivider={index > 0}
                    />
                  ))}
                </ul>
              </section>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
