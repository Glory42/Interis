import { LoadingRegion } from "@/components/ui/PageSkeletons";
import { Skeleton } from "@/components/ui/Skeleton";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { DuotoneBackdrop } from "@/components/film/DuotoneBackdrop";
import { OutlinedRank } from "@/components/film/OutlinedRank";
import { toWeekLabel } from "@/lib/week-label";
import { formatNumber, toIntlLocale } from "@/lib/format-locale";
import { cn } from "@/lib/utils";

export type SpotlightItem = {
  tmdbId: number;
  title: string;
  year: number | null;
  // "Directed by …" / "Created by …"
  credit: string | null;
  backdropUrl: string;
  // "Science Fiction / Action · English" — desktop caption.
  meta?: string | null;
  tmdbRating: number | null;
};

type ArchiveSpotlightProps = {
  kindLabel: string;
  modeLabel: string;
  tone: "film" | "series";
  detailRoute: "/movies/$tmdbId" | "/serials/$tmdbId";
  items: SpotlightItem[];
  // While the first archive page loads, the reel's frame stands in as a skeleton.
  isLoading?: boolean;
  now?: Date;
};

const ROTATE_MS = 7000;
const pad = (value: number) => String(value).padStart(2, "0");

const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const oneDecimal = (value: number): string =>
  formatNumber(value, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

// The archive's opening reel: a letterboxed duotone frame that steps through the top titles.
export const ArchiveSpotlight = ({ kindLabel, modeLabel, tone, detailRoute, items, isLoading = false, now }: ArchiveSpotlightProps) => {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const count = items.length;
  const lowerKind = kindLabel.toLocaleLowerCase(toIntlLocale());
  const lowerMode = modeLabel.toLocaleLowerCase(toIntlLocale());
  const slateLabel = t("mediaArchive.spotlight.slate", {
    app: t("common.appName"),
    kind: kindLabel,
    mode: modeLabel,
  });

  useEffect(() => {
    if (count < 2 || isPaused || prefersReducedMotion()) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % count), ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [count, isPaused]);

  if (count === 0) {
    if (!isLoading) return null;
    return (
      <LoadingRegion
        label={t("mediaArchive.spotlight.loading", { mode: lowerMode, kind: lowerKind })}
        className="mb-5 overflow-hidden rounded-[2px]"
      >
        <div className="slate mono-meta uppercase">
          <span>{slateLabel}</span>
          <span>{toWeekLabel(now ?? new Date())}</span>
        </div>
        <div className="relative aspect-video overflow-hidden md:aspect-auto md:h-[clamp(340px,30vw,460px)]">
          <div className="size-full animate-pulse bg-foreground/8" />
          <div className="absolute bottom-4 left-4 space-y-2">
            <Skeleton className="h-2.5 w-40 rounded-sm bg-white/10" />
            <Skeleton className="h-7 w-56 rounded-sm bg-white/10" />
          </div>
        </div>
        <div className="slate mono-meta uppercase">
          <span className="flex gap-1">
            {Array.from({ length: 5 }, (_, dot) => (
              <span key={dot} className="h-2.5 w-4 rounded-[1px] bg-white/20" />
            ))}
          </span>
          <span className="h-2 w-28 rounded-sm bg-white/10" />
        </div>
      </LoadingRegion>
    );
  }
  const activeIndex = index % count;
  const active = items[activeIndex];
  const position = pad(activeIndex + 1);
  const total = pad(count);
  const reelLabel =
    active.tmdbRating !== null
      ? t("mediaArchive.spotlight.reelWithRating", {
          position,
          total,
          rating: oneDecimal(active.tmdbRating),
        })
      : t("mediaArchive.spotlight.reel", { position, total });

  return (
    <section
      aria-label={t("mediaArchive.spotlight.regionLabel", {
        mode: modeLabel,
        kind: lowerKind,
      })}
      className="mb-5 overflow-hidden rounded-[2px]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="slate mono-meta uppercase">
        <span>{slateLabel}</span>
        <span>{toWeekLabel(now ?? new Date())}</span>
      </div>

      <Link
        to={detailRoute}
        params={{ tmdbId: String(active.tmdbId) }}
        viewTransition
        className="relative block overflow-hidden"
      >
        <div className="relative aspect-video overflow-hidden bg-[color:var(--slate)] md:aspect-auto md:h-[clamp(340px,30vw,460px)]">
          <DuotoneBackdrop tone={tone} fade={false}>
            <img
              src={active.backdropUrl}
              alt=""
              aria-hidden
              className="absolute inset-0 hidden size-full scale-110 object-cover opacity-55 blur-2xl md:block"
            />
            <img
              key={active.backdropUrl}
              src={active.backdropUrl}
              alt=""
              className="relative mx-auto block h-full w-full max-w-full object-contain md:w-auto md:[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
            />
          </DuotoneBackdrop>
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/25" />
          <OutlinedRank
            value={activeIndex + 1}
            className="absolute top-3 right-4 text-[56px] [-webkit-text-stroke:1.5px_rgba(255,255,255,0.7)] sm:text-[80px] md:top-5 md:right-6 md:text-[92px] xl:text-[108px] leading-none"
          />
          <div className="absolute right-24 bottom-4 left-4 md:right-8 md:bottom-6 md:left-8">
            {active.credit ? <p className="mono-meta uppercase text-white/80">{active.credit}</p> : null}
            <p className="font-display text-[22px] leading-tight font-bold tracking-[-0.02em] text-white md:text-[28px] xl:text-[32px]">
              {active.title}
              {active.year ? <span className="ml-2 text-base font-normal text-white/70">({active.year})</span> : null}
            </p>
            {active.meta ? (
              <p className="mono-meta mt-1.5 hidden uppercase text-white/60 md:block">{active.meta}</p>
            ) : null}
          </div>
        </div>
      </Link>

      <div className="slate mono-meta uppercase">
        <span className="flex gap-1">
          {items.map((item, itemIndex) => (
            <button
              key={item.tmdbId}
              type="button"
              aria-label={t("mediaArchive.spotlight.showItem", {
                index: itemIndex + 1,
                count,
              })}
              aria-current={itemIndex === activeIndex}
              onClick={() => setIndex(itemIndex)}
              className={cn("h-2.5 w-4 rounded-[1px] transition-colors", itemIndex > activeIndex && "bg-white/20")}
              style={itemIndex <= activeIndex ? { background: tone === "film" ? "var(--film)" : "var(--series)" } : undefined}
            />
          ))}
        </span>
        <span>{reelLabel}</span>
      </div>
    </section>
  );
};
