import { useTranslation } from "react-i18next";
import { formatCount } from "../interis-wrap-model";
import { localizedPersona } from "./persona-copy";
import type { PersonaSlide as PersonaSlideData } from "./story.types";
import { StoryPosterPath } from "./story-poster";

type PersonaSlideProps = {
  slide: PersonaSlideData;
  username: string;
  year: number;
  onShare: () => void;
};

export const PersonaSlide = ({ slide, username, year, onShare }: PersonaSlideProps) => {
  const { t } = useTranslation();
  const persona = localizedPersona(slide);

  return (
    <div className="recap-persona">
      <div className="recap-persona-wall" aria-hidden>
        {slide.posterPaths.slice(0, 18).map((path, index) => (
          <StoryPosterPath key={`${path}-${index}`} path={path} priority />
        ))}
      </div>
      <div className="recap-persona-scrim" />
      <div className="recap-persona-body">
        <p className="recap-kicker recap-kicker-film">{t("interisWrapStory.slides.persona")}</p>
        <p className="recap-kicker">{t("interisWrapStory.persona.thisYear")}</p>
        <h2 className="recap-persona-name">{persona.name}</h2>
        <p className="recap-serif recap-persona-tagline">{persona.tagline}</p>
        <p className="recap-body-copy recap-persona-description">{persona.description}</p>
        <div className="recap-traits">
          {persona.traits.map((trait) => (
            <span key={trait}>{trait}</span>
          ))}
        </div>
        <div className="recap-persona-foot">
          <span>
            {t("interisWrapStory.persona.basedOn", {
              films: formatCount(slide.totals.films),
              series: formatCount(slide.totals.series),
              episodes: formatCount(slide.totals.episodes),
            })}
          </span>
          <span>{`@${username} · ${year}`}</span>
        </div>
        <button
          type="button"
          className="recap-primary"
          data-story-control
          onClick={onShare}
        >
          {t("interisWrapStory.persona.share")}
        </button>
      </div>
    </div>
  );
};
