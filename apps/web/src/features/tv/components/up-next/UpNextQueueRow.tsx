import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import type { UpNextItem } from "@/features/tv/api";
import { SERIES_MODULE_STYLES } from "@/features/media/styles";
import { formatNumber } from "@/lib/format-locale";
import { episodeKicker, stillFor } from "./up-next-format";
import { MarkWatchedButton } from "./MarkWatchedButton";

// The Calendar Rail page's watch-queue row: a wide still, episode details,
// and one tap to mark watched. Shrinks to a two-column card on phones.
export const UpNextQueueRow = memo(function UpNextQueueRow({ item }: { item: UpNextItem }) {
  const { t } = useTranslation();
  const { series, episode } = item;
  const progress = item.numberOfEpisodes
    ? t("tvUpNext.progress", {
        watched: formatNumber(item.watchedEpisodesCount),
        total: formatNumber(item.numberOfEpisodes),
      })
    : null;
  const percent = item.numberOfEpisodes ? Math.min(100, (item.watchedEpisodesCount / item.numberOfEpisodes) * 100) : null;

  return (
    <article
      className="grid grid-cols-[132px_minmax(0,1fr)] items-center gap-3 overflow-hidden rounded-[3px] border pr-3 md:grid-cols-[270px_minmax(0,1fr)_auto] md:gap-5 md:pr-[18px]"
      style={{
        borderColor: SERIES_MODULE_STYLES.border,
        background: "color-mix(in srgb, var(--surface) 46%, transparent)",
      }}
    >
      <Link
        to="/serials/$tmdbId/season/$seasonNumber"
        params={{ tmdbId: String(series.tmdbId), seasonNumber: String(episode.seasonNumber) }}
        className="relative row-span-2 block self-stretch bg-[color:var(--card)] md:row-span-1 md:min-h-[145px]"
        viewTransition
      >
        <img src={stillFor(item)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        {item.newEpisodesCount > 0 ? (
          <span
            className="mono-meta absolute top-2 left-2 rounded-[2px] px-1.5 py-0.5 uppercase sm:top-2.5 sm:left-2.5"
            style={{ background: SERIES_MODULE_STYLES.accent, color: "var(--bg)" }}
          >
            {t("tvUpNext.newBadge", {
              formattedCount: formatNumber(item.newEpisodesCount),
            })}
          </span>
        ) : null}
        {percent !== null ? (
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-background/65">
            <span className="block h-full" style={{ width: `${percent}%`, background: SERIES_MODULE_STYLES.accent }} />
          </span>
        ) : null}
      </Link>

      <div className="min-w-0 pt-3 md:py-3">
        <p className="kicker truncate" style={{ color: SERIES_MODULE_STYLES.accent }}>
          {episodeKicker(episode)}
        </p>
        <h3 className="mt-1 font-display text-lg leading-[1.08] font-bold tracking-[-0.01em] text-foreground md:text-[21px]">
          {episode.name}
        </h3>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[12.5px] text-muted-foreground">
          <Link
            to="/serials/$tmdbId"
            params={{ tmdbId: String(series.tmdbId) }}
            className="text-foreground hover:underline"
            viewTransition
          >
            {series.title}
          </Link>
          {progress ? <span className="mono-meta shrink-0 uppercase">{progress}</span> : null}
        </div>
      </div>

      <MarkWatchedButton
        item={item}
        className="col-start-2 row-start-2 mb-3 w-max justify-self-start md:col-start-3 md:row-start-1 md:mb-0"
      />
    </article>
  );
});
