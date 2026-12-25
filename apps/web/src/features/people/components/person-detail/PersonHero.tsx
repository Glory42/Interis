import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CreditsList } from "@/components/film/CreditsList";
import { DuotoneBackdrop } from "@/components/film/DuotoneBackdrop";
import type { PersonDetailResponse } from "@/features/people/api";
import { formatNumber } from "@/lib/format-locale";
import { buildPersonExternalLinks, type PersonExternalLink } from "./external-links";
import { toAge, toLifeDate, toPersonStats, toWorkedJobs } from "./person-hero.model";

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

type PersonHeroProps = {
  role: "actor" | "director";
  detail: PersonDetailResponse;
  now?: Date;
};

const linkText = (link: PersonExternalLink) => {
  if (link.isHomepage) return new URL(link.href).host.replace(/^www\./, "");
  return link.href.split("/").filter(Boolean).pop() ?? link.label;
};

// The person as an opening credit: slate with life facts, a still from their best-known title,
// the portrait with its credits, then name, jobs, counts and a short biography.
export const PersonHero = ({ role, detail, now }: PersonHeroProps) => {
  const { t } = useTranslation();
  const [isBioOpen, setIsBioOpen] = useState(false);
  const { person } = detail;
  const still = detail.knownFor.find((credit) => credit.backdropPath);
  const born = toLifeDate(person.birthday);
  const died = toLifeDate(person.deathday);
  const age = toAge(person.birthday, person.deathday, now ?? new Date());
  const slateFacts = [
    born ? t("people.hero.bornShort", { date: born }) : null,
    died ? t("people.hero.diedShort", { date: died }) : null,
    person.placeOfBirth,
  ]
    .filter(Boolean)
    .join(" · ");
  const jobs =
    role === "director"
      ? toWorkedJobs(detail)
          .slice(0, 3)
          .map((row) => row.job)
      : [t("people.hero.jobsActing")];
  const stats = toPersonStats(detail, role);
  const links = buildPersonExternalLinks(person);
  const roleLabel = t(role === "director" ? "people.roles.director" : "people.roles.actor");

  return (
    <section className="overflow-hidden rounded-[3px] border border-[color:var(--line)]">
      <div className="slate mono-meta uppercase">
        <span>{t("people.hero.slate", { role: roleLabel })}</span>
        {slateFacts ? <span className="truncate">{slateFacts}</span> : null}
      </div>

      <div className="relative h-36 sm:h-40">
        <DuotoneBackdrop tone="film">
          {still?.backdropPath ? <img src={`${TMDB_IMAGE_BASE}/w1280${still.backdropPath}`} alt="" className="size-full object-cover" /> : null}
        </DuotoneBackdrop>
        {still ? (
          <span className="mono-meta absolute top-2 right-3 uppercase text-white/70">
            {[
              t("people.hero.still"),
              still.title,
              still.releaseYear !== null ? formatNumber(still.releaseYear, { useGrouping: false }) : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
        ) : null}
      </div>

      <div className="relative -mt-16 flex flex-col gap-5 px-4 pb-5 sm:flex-row sm:px-5">
        <div className="w-32 shrink-0">
          {person.profilePath ? (
            <img src={`${TMDB_IMAGE_BASE}/w342${person.profilePath}`} alt="" className="aspect-2/3 w-full rounded-[2px] border border-[color:var(--line)] object-cover" />
          ) : (
            <div className="display-3 flex aspect-2/3 w-full items-center justify-center rounded-[2px] border border-[color:var(--line)] bg-card text-muted-foreground">
              {person.name.slice(0, 1)}
            </div>
          )}
          <CreditsList
            className="mt-2.5 text-[11px]"
            rows={[
              { label: t("people.hero.labels.born"), value: born },
              { label: t("people.hero.labels.died"), value: died },
              { label: t("people.hero.labels.age"), value: age !== null ? formatNumber(age) : null },
              ...links.map((link) => {
                const text = linkText(link);
                return {
                  label: link.label,
                  value: (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      title={text}
                      className="flex min-w-0 justify-end text-primary hover:underline"
                    >
                      <span className="truncate">{text}</span>
                      <span aria-hidden className="ml-1 shrink-0">↗</span>
                    </a>
                  ),
                };
              }),
            ]}
          />
        </div>

        <div className="min-w-0 flex-1 sm:pt-20">
          <p className="kicker text-muted-foreground">{jobs.join(" · ")}</p>
          <h1 className="display-1 leading-none text-foreground">{person.name}</h1>
          {stats.length > 0 ? (
            <p className="mono-meta mt-2 flex flex-wrap gap-x-3.5 uppercase text-muted-foreground">
              {stats.map((stat) => (
                <span key={stat.label}>
                  <b className="text-base text-foreground">{formatNumber(stat.value)}</b> <span>{stat.label}</span>
                </span>
              ))}
            </p>
          ) : null}
          {person.biography ? (
            <div className="mt-2.5">
              <p className={`body whitespace-pre-line text-muted-foreground ${isBioOpen ? "" : "line-clamp-3"}`}>{person.biography}</p>
              <button type="button" onClick={() => setIsBioOpen((open) => !open)} className="body-s border-b border-[color:var(--line-strong)] text-foreground">
                {isBioOpen ? t("people.hero.less") : t("people.hero.more")}
              </button>
              {person.biographySource ? <p className="caption mt-1 text-[color:var(--faint)]">{person.biographySource}</p> : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
};
