import { memo } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { RocketDisplay } from "@/components/film/rating/RocketDisplay";
import type { ListDetail } from "@/features/lists/api";
import { getPosterUrl } from "@/features/media/tmdb-images";
import { formatNumber } from "@/lib/format-locale";

type ListItem = ListDetail["items"][number];

const routeFor = (item: ListItem) => (item.itemType === "movie" ? "/movies/$tmdbId" : "/serials/$tmdbId");

const TitleLink = ({ item, className, children }: { item: ListItem; className?: string; children: React.ReactNode }) =>
  item.tmdbId !== null ? (
    <Link to={routeFor(item)} params={{ tmdbId: String(item.tmdbId) }} className={className} viewTransition>
      {children}
    </Link>
  ) : (
    <span className={className}>{children}</span>
  );

// One ranked row: rank, poster, title with year and credit, the note, the owner's score,
// and who added it when that was a List Collaborator rather than the owner.
export const ListDetailRow = memo(function ListDetailRow({
  item,
  rank,
  ownerId,
}: {
  item: ListItem;
  rank: number | null;
  ownerId?: string;
}) {
  const { t } = useTranslation();
  const missingTitle = t("lists.detailItems.missingTitle");
  const credit = [item.releaseYear, item.credit].filter(Boolean).join(" · ");
  return (
    <li
      aria-label={item.title ?? missingTitle}
      className="flex items-center gap-3 border-b border-[color:var(--line)] px-1 py-3 last:border-b-0 sm:gap-3.5"
    >
      {rank !== null ? (
        <span
          aria-label={t("lists.detailItems.rankAria", { rank: formatNumber(rank) })}
          className="w-6 shrink-0 text-center font-display text-[18px] leading-none font-semibold text-primary italic tabular-nums sm:w-8 sm:text-[21px]"
        >
          {String(rank).padStart(2, "0")}
        </span>
      ) : null}
      <TitleLink item={item} className="w-10 shrink-0">
        <img
          src={getPosterUrl(item.posterPath)}
          alt=""
          className="aspect-2/3 w-full rounded-[2px] border border-[color:var(--line)] object-cover"
          loading="lazy"
        />
      </TitleLink>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <TitleLink
            item={item}
            className={
              item.title
                ? "font-display text-[17px] leading-[1.2] font-bold text-foreground hover:underline sm:text-[17.5px]"
                : "font-display text-[17px] leading-[1.2] font-bold text-muted-foreground sm:text-[17.5px]"
            }
          >
            {item.title ?? missingTitle}
          </TitleLink>
          {credit ? (
            <span className="font-mono text-[9px] tracking-[0.08em] text-[color:var(--faint)] uppercase">
              {credit}
            </span>
          ) : null}
        </p>
        {item.note ? (
          <p className="user-text tagline mt-0.5 text-[15px] leading-[1.25] text-muted-foreground sm:text-[17px]">
            {`“${item.note}”`}
          </p>
        ) : null}
        {item.addedBy && ownerId && item.addedBy.userId !== ownerId ? (
          <p className="mt-0.5 font-mono text-[9px] tracking-[0.08em] text-[color:var(--faint)] uppercase">
            {t("lists.detailItems.addedBy", { username: item.addedBy.username })}
          </p>
        ) : null}
      </div>
      {item.ownerRating !== null ? (
        <span className="hidden shrink-0 sm:inline-flex">
          <RocketDisplay rating={item.ownerRating} variant="compact" size="sm" />
        </span>
      ) : null}
    </li>
  );
});

export const ListDetailPoster = memo(function ListDetailPoster({ item, rank }: { item: ListItem; rank: number | null }) {
  const { t } = useTranslation();
  const credit = [item.releaseYear, item.credit].filter(Boolean).join(" · ");
  return (
    <TitleLink item={item} className="group block">
      <div className="relative mb-1.5 aspect-2/3 overflow-hidden rounded-[2px] border border-[color:var(--line)] transition-all duration-150 group-hover:-translate-y-0.5 group-hover:border-primary/55">
        <img src={getPosterUrl(item.posterPath)} alt="" className="size-full object-cover" loading="lazy" />
        {rank !== null ? (
          <span
            aria-hidden="true"
            className="absolute top-1 left-1.5 z-10 font-display text-xl leading-none font-semibold text-foreground italic [text-shadow:0_1px_8px_color-mix(in_srgb,var(--background)_85%,transparent)]"
          >
            {String(rank).padStart(2, "0")}
          </span>
        ) : null}
      </div>
      <p className="line-clamp-1 font-display text-[13px] leading-[1.2] font-bold text-foreground">
        {item.title ?? t("lists.detailItems.missingTitle")}
      </p>
      {credit ? (
        <p className="mt-0.5 line-clamp-1 font-mono text-[9px] text-[color:var(--faint)]">{credit}</p>
      ) : null}
    </TitleLink>
  );
});
