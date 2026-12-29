import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import type { EmptySlide as EmptySlideData } from "./story.types";

type EmptySlideProps = {
  slide: EmptySlideData;
  isOwner: boolean;
};

export const EmptySlide = ({ slide, isOwner }: EmptySlideProps) => {
  const { t } = useTranslation();
  return (
    <div className="recap-empty">
      <p className="recap-kicker">{t("interisWrapStory.slides.empty")}</p>
      <h2 className="recap-statement recap-empty-title">{t("interisWrapStory.empty.title")}</h2>
      <p className="recap-body-copy">
        {t("interisWrapStory.empty.body", { year: slide.year })}
      </p>
      <div className="recap-empty-actions">
        {isOwner ? (
          <Link to="/movies" className="recap-primary">
            {t("interisWrapStory.actions.logFilm")}
          </Link>
        ) : (
          <Link to="/" className="recap-primary">
            {t("interisWrapStory.actions.startJournal")}
          </Link>
        )}
        {!isOwner ? (
          <Link
            to="/profile/$username/year/$year"
            params={{ username: slide.user.username, year: String(slide.year) }}
            className="recap-secondary"
          >
            {t("interisWrapStory.empty.seeStats")}
          </Link>
        ) : null}
      </div>
    </div>
  );
};
