import { useTranslation } from "react-i18next";
import { formatNumber } from "@/lib/format-locale";
import type { GenreSlide as GenreSlideData } from "./story.types";
import { StoryPosterStrip } from "./story-poster-strip";

type GenreSlideProps = {
  slide: GenreSlideData;
  posterPaths?: string[];
};

export const GenreSlide = ({ slide, posterPaths = [] }: GenreSlideProps) => {
  const { t } = useTranslation();
  const top = slide.genres[0];
  if (!top) return null;
  const percent = (share: number) =>
    formatNumber(share, { style: "percent", maximumFractionDigits: 0 });

  return (
    <div className="recap-genre">
      <p className="recap-kicker">{t("yearReviewStory.slides.genre")}</p>
      <h2 className="recap-genre-word">{top.genre}</h2>
      <p className="recap-statement">
        {t("yearReviewStory.genre.statement", { percent: percent(top.share) })}
      </p>
      <StoryPosterStrip posterPaths={posterPaths} />
      <div className="recap-genre-rows">
        {slide.genres.slice(0, 3).map((genre) => (
          <div key={genre.genre} className="recap-genre-row">
            <span>{genre.genre}</span>
            <b>{percent(genre.share)}</b>
          </div>
        ))}
      </div>
    </div>
  );
};
