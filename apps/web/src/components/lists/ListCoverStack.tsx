import { cn } from "@/lib/utils";

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

const getSmallPosterUrl = (posterPath: string | null): string =>
  posterPath ? `${TMDB_IMAGE_BASE}/w92${posterPath}` : "";

type CoverSize = "card" | "compact" | "liked";

const COVER_LAYOUT: Record<
  CoverSize,
  { max: number; container: string; poster: string; offsets: string[] }
> = {
  card: {
    max: 3,
    container: "h-[57px] w-[74px] lg:h-[66px] lg:w-[82px]",
    poster: "h-[57px] w-[38px] rounded-[2px] border-[color:var(--line)] lg:h-[62px] lg:w-[42px]",
    offsets: ["left-0", "left-[18px] lg:left-5", "left-9 lg:left-10"],
  },
  compact: {
    max: 4,
    container: "h-[61px] w-[88px]",
    poster: "h-[60px] w-[39px] rounded-[2px] border-[color:var(--line)]",
    offsets: ["left-0", "left-4", "left-8", "left-12"],
  },
  liked: {
    max: 4,
    container: "h-[70px] w-[168px]",
    poster: "h-[70px] w-[48px] rounded-md border-border/40",
    offsets: ["left-0", "left-10", "left-20", "left-[120px]"],
  },
};

type ListCoverStackProps = {
  covers: ReadonlyArray<{ posterPath: string | null }>;
  size?: CoverSize;
  emptyCount?: number;
};

// The overlapping poster pile used by every List card, from the ledger row to
// the feed preview and the liked-lists tab.
export const ListCoverStack = ({ covers, size = "compact", emptyCount }: ListCoverStackProps) => {
  const layout = COVER_LAYOUT[size];
  const visible = covers.slice(0, layout.max);
  const hasAnyCover = visible.some((cover) => cover.posterPath);

  return (
    <span aria-hidden="true" className={cn("relative block shrink-0", layout.container)}>
      {Array.from({ length: layout.max }).map((_, index) => {
        const posterUrl = getSmallPosterUrl(visible[index]?.posterPath ?? null);
        return (
          <span
            key={index}
            className={cn(
              "absolute top-0 overflow-hidden border bg-muted/20 shadow-[-4px_2px_10px_color-mix(in_srgb,var(--background)_75%,transparent)] transition-transform duration-150 group-hover:-translate-y-0.5",
              layout.poster,
              layout.offsets[index],
            )}
            style={{ zIndex: layout.max - index }}
          >
            {posterUrl ? <img src={posterUrl} alt="" className="size-full object-cover" loading="lazy" /> : null}
          </span>
        );
      })}
      {!hasAnyCover && emptyCount !== undefined ? (
        <span className="absolute inset-0 z-10 grid place-items-center font-mono text-[10px] text-muted-foreground/50">
          {emptyCount}
        </span>
      ) : null}
    </span>
  );
};
