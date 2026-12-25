import { Bookmark } from "lucide-react";
import { useTranslation } from "react-i18next";
import { RocketDisplay } from "@/components/film/rating/RocketDisplay";
import type { ViewerStatus } from "@/features/viewer-status/api";
import { cn } from "@/lib/utils";
import { toYear } from "./mappers";
import type { SearchResultEntry } from "./types";
import { getPosterUrl } from "@/features/media/tmdb-images";

type SearchResultRowProps = {
  inputId: string;
  entry: SearchResultEntry;
  index: number;
  isHighlighted: boolean;
  onHover: (index: number) => void;
  onSelect: (entry: SearchResultEntry) => void;
  // The signed-in viewer's marks: their status for a title, or whether they follow a member.
  status?: ViewerStatus | null;
  isFollowed?: boolean;
};

// Watched / watchlisted in the title's colour, then the viewer's rocket score.
const TitleMarks = ({ status, colorClass }: { status: ViewerStatus; colorClass: string }) => {
  const { t } = useTranslation();
  const showWatchlist = status.watchlisted && !status.watched;
  if (!status.watched && !showWatchlist && status.rating === null) return null;

  return (
    <span className="mono-meta flex shrink-0 items-center gap-1.5">
      {status.watched ? (
        <span aria-label={t("search.row.watchedAria")} title={t("search.row.watchedAria")} className={colorClass}>
          ◉
        </span>
      ) : null}
      {showWatchlist ? (
        <span
          aria-label={t("search.row.watchlistAria")}
          title={t("search.row.watchlistAria")}
          className={cn("inline-flex", colorClass)}
        >
          <Bookmark aria-hidden className="size-3" />
        </span>
      ) : null}
      {status.rating !== null ? <RocketDisplay rating={status.rating} size="sm" variant="compact" /> : null}
    </span>
  );
};

// One result: poster or avatar, the name, and "Film · 1999 · David Fincher" / "Member · @name".
export const SearchResultRow = ({
  inputId,
  entry,
  index,
  isHighlighted,
  onHover,
  onSelect,
  status,
  isFollowed = false,
}: SearchResultRowProps) => {
  const { t } = useTranslation();
  const isUser = entry.kind === "users";
  const meta = isUser
    ? t("search.row.member", { username: entry.username })
    : [
        t(entry.kind === "movie" ? "search.row.film" : "search.row.tv"),
        toYear(entry.kind === "movie" ? entry.releaseDate : entry.firstAirDate),
        entry.credit,
      ]
        .filter(Boolean)
        .join(" · ");
  const kindColorClass =
    entry.kind === "movie" ? "text-[color:var(--film)]" : entry.kind === "serials" ? "text-[color:var(--series)]" : "text-muted-foreground";

  return (
    <li>
      <button
        id={`${inputId}-result-${index}`}
        type="button"
        role="option"
        aria-selected={isHighlighted}
        className={cn(
          "flex w-full items-center gap-3 border-l-2 px-4 py-2 text-left transition-colors",
          isHighlighted ? "border-l-[color:var(--primary)] bg-foreground/5" : "border-l-transparent hover:bg-foreground/5",
        )}
        onMouseEnter={() => onHover(index)}
        onClick={() => onSelect(entry)}
      >
        {isUser ? (
          entry.avatarUrl ? (
            <img src={entry.avatarUrl} alt="" className="size-8 shrink-0 rounded-full object-cover" loading="lazy" />
          ) : (
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs text-primary">
              {entry.username.slice(0, 1).toLowerCase()}
            </span>
          )
        ) : (
          <img src={getPosterUrl(entry.posterPath)} alt="" className="aspect-2/3 w-7 shrink-0 rounded-[2px] object-cover" loading="lazy" />
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-foreground">{isUser ? entry.displayName : entry.title}</span>
          <span className={cn("mono-meta block truncate uppercase", kindColorClass)}>{meta}</span>
        </span>
        {isUser ? (
          isFollowed ? (
            <span className="mono-meta shrink-0 uppercase text-muted-foreground">{t("search.row.following")}</span>
          ) : null
        ) : status ? (
          <TitleMarks status={status} colorClass={kindColorClass} />
        ) : null}
      </button>
    </li>
  );
};
