import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Clapperboard, Film, Sparkles } from "lucide-react";
import { Slate } from "@/components/film/Slate";
import {
  PROJECTION_BOOTH_FILMS,
  pickProjectionBoothFilm,
} from "@/features/easter-eggs/projection-booth-films";
import { useSecretThemeUnlocked, SECRET_THEME_LABEL } from "@/features/theme/secret-theme";
import { useIsRedRoomTheme } from "@/features/theme/useIsRedRoomTheme";

const CREDITS = [
  ["Directed by", "Everyone who logs a watch."],
  ["Starring", "Film, Series, and you."],
  ["Filmed on location", "A dark room with a bright screen."],
  ["Motto", "Logged, not filtered."],
] as const;

export const ProjectionBoothPage = () => {
  const navigate = useNavigate();
  const isThemeUnlocked = useSecretThemeUnlocked();
  const isRedRoomTheme = useIsRedRoomTheme();
  const [lastPick, setLastPick] = useState<number | null>(null);

  const rollAFilm = () => {
    const film = pickProjectionBoothFilm(lastPick);
    setLastPick(film.tmdbId);
    void navigate({
      to: "/movies/$tmdbId",
      params: { tmdbId: String(film.tmdbId) },
    });
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8">
      <div className="overflow-hidden rounded-[3px] border border-[color:var(--line)]">
        <Slate left={["Projection booth", "This is cinema"]} right={["Staff only", "Unless you found the door"]} />

        <div className="px-5 py-8 sm:px-8">
          <p className="kicker text-primary">You found the booth</p>
          <h1 className="display-1 mt-2 text-foreground">You found the projection booth.</h1>
          <p className="body mt-3 max-w-xl text-muted-foreground">
            The projector&apos;s still warm. Pull up a seat — tonight&apos;s programme is films about the pictures,
            and the credits are below.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={rollAFilm}
              className="inline-flex min-h-11 items-center gap-2 rounded-[3px] bg-primary px-3.5 py-2 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Sparkles aria-hidden className="size-4" />
              Roll a film
            </button>
            <span className="mono-meta text-muted-foreground">
              {lastPick === null ? "One from tonight's programme" : "Another one, coming right up"}
            </span>
          </div>
        </div>
      </div>

      <section aria-labelledby="projection-programme-heading" className="mt-8">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="kicker text-muted-foreground">Tonight&apos;s programme</p>
            <h2 id="projection-programme-heading" className="display-3 mt-1 text-foreground">
              The Projection Booth
            </h2>
          </div>
          <span className="mono-meta hidden shrink-0 items-center gap-1.5 text-muted-foreground sm:inline-flex">
            <Clapperboard aria-hidden className="size-3.5" />
            A secret list · {PROJECTION_BOOTH_FILMS.length} films
          </span>
        </div>

        <ol className="grid gap-3 sm:grid-cols-2">
          {PROJECTION_BOOTH_FILMS.map((film, index) => (
            <li key={film.tmdbId}>
              <Link
                to="/movies/$tmdbId"
                params={{ tmdbId: String(film.tmdbId) }}
                viewTransition
                className="group flex h-full gap-3 rounded-[3px] border border-[color:var(--line)] p-3 transition-colors hover:border-[color:var(--primary)]"
              >
                <span className="mono-meta w-6 shrink-0 pt-0.5 text-primary">{String(index + 1).padStart(2, "0")}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="text-sm font-semibold text-foreground group-hover:underline">{film.title}</span>
                    <span className="mono-meta text-muted-foreground">{film.year}</span>
                  </span>
                  <span className="kicker mt-0.5 block text-[9px] text-[color:var(--film)]">{film.credit}</span>
                  <span className="body-s mt-1 block text-muted-foreground">{film.note}</span>
                </span>
                <Film aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="projection-credits-heading" className="mt-10">
        <Slate left={["End credits"]} right={["The end", "For now"]} />
        <div className="rounded-b-[3px] border border-t-0 border-[color:var(--line)] px-5 py-6 sm:px-8">
          <h2 id="projection-credits-heading" className="font-serif text-3xl italic text-foreground">
            Fin.
          </h2>
          <dl className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {CREDITS.map(([role, line]) => (
              <div key={role}>
                <dt className="kicker text-muted-foreground">{role}</dt>
                <dd className="body-s text-foreground">{line}</dd>
              </div>
            ))}
          </dl>
          <p className="body-s mt-5 text-muted-foreground">
            {isThemeUnlocked
              ? isRedRoomTheme
                ? `The holiday print is running: ${SECRET_THEME_LABEL} lives in Settings → Preferences. Merry screening.`
                : `The projectionist's print is unlocked: ${SECRET_THEME_LABEL} lives in Settings → Preferences.`
              : "The projectionist's tip: ten quick taps on the logo unlocks a hidden print."}
          </p>
        </div>
      </section>
    </div>
  );
};
