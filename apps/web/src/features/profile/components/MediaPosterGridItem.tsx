import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import type { UserInteractionFilm } from "@/features/profile/api";
import { getRelativeTime } from "@/features/profile/utils/profile.utils";
import { getPosterUrl } from "@/features/media/tmdb-images";

const routeByMediaType: Record<string, "/movies/$tmdbId" | "/serials/$tmdbId" | null> = {
  movie: "/movies/$tmdbId",
  tv: "/serials/$tmdbId",
};

type MediaPosterGridItemProps = {
  item: UserInteractionFilm;
  interactionVerb: string;
};

export const MediaPosterGridItem = ({ item, interactionVerb }: MediaPosterGridItemProps) => {
  const { t } = useTranslation();
  const mediaRoute = routeByMediaType[item.mediaType];
  const interaction = t("profile.mediaGrid.interaction", {
    verb: interactionVerb,
    time: getRelativeTime(item.lastInteractionAt),
  });

  const card = (
    <>
      <div className="relative mb-1.5 aspect-2/3 overflow-hidden rounded-lg border border-border/70 bg-card/25">
        <img
          src={getPosterUrl(item.posterPath)}
          alt={item.title}
          className="h-full w-full object-cover opacity-90 transition-[transform,opacity] duration-500 group-hover:scale-105 group-hover:opacity-100"
          loading="lazy"
        />
      </div>

      <p className="line-clamp-1 text-[11px] font-semibold text-foreground/95 transition-colors group-hover:text-primary">
        {item.title}
      </p>
      <p className="mt-0.5 text-[10px] text-muted-foreground/85">
        {[item.releaseYear, interaction].filter(Boolean).join(" · ")}
      </p>
    </>
  );

  if (mediaRoute) {
    return (
      <Link to={mediaRoute} params={{ tmdbId: String(item.tmdbId) }} className="group block" viewTransition>
        {card}
      </Link>
    );
  }

  return <div className="group block">{card}</div>;
};
