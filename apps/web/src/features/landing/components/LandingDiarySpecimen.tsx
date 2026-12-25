import { useTranslation } from "react-i18next";
import { RocketDisplay } from "@/components/film/rating/RocketDisplay";
import { toWeekLabel } from "@/lib/week-label";
import type { TrendingFilm } from "@/features/feed/types";
import { getPosterUrl } from "@/features/media/tmdb-images";

const EXAMPLE = [
  { key: "fri", rating: 9 },
  { key: "wed", rating: 7 },
  { key: "mon", rating: 8 },
] as const;

// An example of what a diary week looks like, built from this week's trending posters.
export const LandingDiarySpecimen = ({ films }: { films: TrendingFilm[] }) => {
  const { t } = useTranslation();

  return (
    <div className="overflow-hidden rounded-[3px] border border-[color:var(--line)]">
      <div className="slate mono-meta uppercase">
        <span>{t("landing.specimen.heading")}</span>
        <span>{toWeekLabel(new Date()).split(" · ")[0]}</span>
      </div>
      <ol>
        {EXAMPLE.map((row, index) => {
          const film = films[index];
          return (
            <li key={row.key} className="flex items-center gap-3 border-b border-[color:var(--line)] px-3 py-2.5 last:border-0">
              <span className="mono-meta w-12 shrink-0 uppercase text-muted-foreground">
                {t(`landing.specimen.days.${row.key}`)}
              </span>
              <span className="aspect-[2/3] w-8 shrink-0 overflow-hidden rounded-[2px] bg-foreground/10">
                {film?.posterPath ? <img src={getPosterUrl(film.posterPath)} alt="" className="h-full w-full object-cover" /> : null}
              </span>
              <span className="body-s min-w-0 flex-1 truncate text-foreground">
                {film ? `${film.title}${film.releaseYear ? ` · ${film.releaseYear}` : ""}` : t("landing.specimen.fallbackTitle")}
              </span>
              <RocketDisplay rating={row.rating} variant="compact" size="sm" />
            </li>
          );
        })}
      </ol>
    </div>
  );
};
