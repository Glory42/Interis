import { LineRowsSkeleton, LoadingRegion } from "@/components/ui/PageSkeletons";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { SentenceSelect } from "@/components/ui/SentenceSelect";
import type { PersonCreditItem, PersonDetailResponse } from "@/features/people/api";
import { formatNumber } from "@/lib/format-locale";
import { cn } from "@/lib/utils";
import { getCreditOrderOptions, toCreditGroups, toCreditLine } from "./filmography-model";
import type { CreditMediaTab, CreditOrder, CreditRoleTab } from "./types";
import { getPosterUrl } from "@/features/media/tmdb-images";

type PersonFilmographyProps = {
  counts: PersonDetailResponse["credits"]["counts"];
  mediaTab: CreditMediaTab;
  roleTab: CreditRoleTab;
  order: CreditOrder;
  onMediaTabChange: (tab: CreditMediaTab) => void;
  onRoleTabChange: (tab: CreditRoleTab) => void;
  onOrderChange: (order: CreditOrder) => void;
  credits: PersonCreditItem[];
  isLoading: boolean;
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  now?: Date;
};

const CreditRow = memo(function CreditRow({ credit, now }: { credit: PersonCreditItem; now: Date }) {
  useTranslation();
  const line = toCreditLine(credit, now);
  return (
    <li>
      <Link
        to={credit.mediaType === "tv" ? "/serials/$tmdbId" : "/movies/$tmdbId"}
        params={{ tmdbId: String(credit.tmdbId) }}
        className="flex items-center gap-3 border-t border-[color:var(--line)] py-2 hover:bg-foreground/[0.03]"
        viewTransition
      >
        <span className="mono-meta w-10 shrink-0 text-muted-foreground">
          {credit.releaseYear !== null ? formatNumber(credit.releaseYear, { useGrouping: false }) : "—"}
        </span>
        {credit.posterPath ? (
          <img src={getPosterUrl(credit.posterPath)} alt="" className="aspect-2/3 w-8 shrink-0 rounded-[2px] object-cover" loading="lazy" />
        ) : (
          <span aria-hidden className="flex aspect-2/3 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[2px] border border-[color:var(--line)] p-0.5 text-center text-[6px] leading-tight text-muted-foreground">
            {credit.title}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-foreground">{credit.title}</span>
          <span className="body-s block truncate text-muted-foreground">{line.text}</span>
        </span>
        {line.badges.map((badge) => (
          <span key={badge} className="mono-meta shrink-0 rounded-[2px] border border-[color:var(--line)] px-1.5 py-0.5 uppercase text-muted-foreground">
            {badge}
          </span>
        ))}
      </Link>
    </li>
  );
});

// Crew or cast as tabs, a film/TV + order sentence, then one row per title grouped by decade.
export const PersonFilmography = ({
  counts,
  mediaTab,
  roleTab,
  order,
  onMediaTabChange,
  onRoleTabChange,
  onOrderChange,
  credits,
  isLoading,
  hasMore,
  isLoadingMore,
  onLoadMore,
  now = new Date(),
}: PersonFilmographyProps) => {
  const { t } = useTranslation();
  const roleCounts = counts[mediaTab];
  const total = (tab: CreditMediaTab) => counts[tab][roleTab];
  const mediaOptions = [
    {
      value: "combined",
      word: t("people.filmography.media.combinedWord"),
      label: t("people.filmography.media.combinedLabel", {
        total: formatNumber(total("combined")),
      }),
    },
    {
      value: "movies",
      word: t("people.filmography.media.moviesWord"),
      label: t("people.filmography.media.moviesLabel", {
        total: formatNumber(total("movies")),
      }),
    },
    {
      value: "tv",
      word: t("people.filmography.media.tvWord"),
      label: t("people.filmography.media.tvLabel", {
        total: formatNumber(total("tv")),
      }),
    },
  ] as const;

  return (
    <div>
      <div role="tablist" aria-label={t("people.filmography.creditsAria")} className="flex gap-1 border-b border-[color:var(--line)]">
        {(["crew", "cast"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={roleTab === tab}
            onClick={() => onRoleTabChange(tab)}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 text-sm",
              roleTab === tab ? "border-[color:var(--primary)] text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {tab === "crew" ? t("people.filmography.crew") : t("people.filmography.cast")}{" "}
            <small className="mono-meta text-muted-foreground">{formatNumber(roleCounts[tab])}</small>
          </button>
        ))}
      </div>

      <p className="body-s my-3 text-muted-foreground">
        {t("people.filmography.showingPrefix")}
        <SentenceSelect value={mediaTab} options={mediaOptions} onChange={onMediaTabChange} />
        {t("people.filmography.separator")}
        <SentenceSelect value={order} options={getCreditOrderOptions()} onChange={onOrderChange} />
        {t("people.filmography.suffix")}
      </p>

      {isLoading ? (
        <LoadingRegion label={t("people.filmography.loading")}>
          <LineRowsSkeleton count={6} withAvatar={false} />
        </LoadingRegion>
      ) : credits.length === 0 ? (
        <p className="body-s border-t border-[color:var(--line)] pt-3 text-muted-foreground">{t("people.filmography.empty")}</p>
      ) : (
        toCreditGroups(credits, order).map((decade) => (
          <section key={decade.label} role="group" aria-label={decade.label} className="mb-3">
            <p className="kicker mb-1 text-muted-foreground">{decade.label}</p>
            <ol>
              {decade.credits.map((credit) => (
                <CreditRow key={`${credit.mediaType}-${credit.tmdbId}`} credit={credit} now={now} />
              ))}
            </ol>
          </section>
        ))
      )}

      {hasMore ? (
        <button
          type="button"
          disabled={isLoadingMore}
          onClick={onLoadMore}
          className="mono-meta mt-3 rounded-[3px] border border-[color:var(--line)] px-4 py-2 uppercase text-muted-foreground hover:text-foreground disabled:opacity-60"
        >
          {isLoadingMore ? t("people.filmography.loadingMore") : t("people.filmography.loadMore")}
        </button>
      ) : null}
    </div>
  );
};
