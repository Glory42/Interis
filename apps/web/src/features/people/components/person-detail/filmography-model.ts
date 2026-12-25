import { translate } from "@/features/locale/i18n";
import type { PersonCreditItem } from "@/features/people/api";
import { formatNumber } from "@/lib/format-locale";
import { formatDecadeLabel } from "@/lib/decade-label";
import type { CreditOrder } from "./types";

export type CreditLine = { text: string; badges: string[] };
export type CreditDecade = { label: string; credits: PersonCreditItem[] };

const VOICE_MARK = /\s*\((?:voice|uncredited voice)\)\s*$/i;

// One line per title: its jobs merged, or the role "as …", plus Voice / episode / upcoming badges.
export const toCreditLine = (credit: PersonCreditItem, now: Date): CreditLine => {
  const badges: string[] = [];
  let text = credit.jobs.length > 0 ? credit.jobs.join(" · ") : (credit.department ?? "");

  if (credit.character) {
    if (VOICE_MARK.test(credit.character)) badges.push(translate("people.filmography.lines.voice"));
    const role = credit.character.replace(VOICE_MARK, "").trim();
    text = role ? translate("people.filmography.lines.asRole", { role }) : text;
  }
  if (credit.mediaType === "tv" && credit.episodeCount) {
    badges.push(
      translate("people.filmography.lines.episodes", {
        episodes: formatNumber(credit.episodeCount),
      }),
    );
  }
  if (credit.releaseDate && new Date(credit.releaseDate) > now) {
    badges.push(translate("people.filmography.lines.upcoming"));
  }

  return { text, badges };
};

// Ordered choices for the filmography sentence menu.
export const getCreditOrderOptions = () =>
  [
    {
      value: "recent",
      word: translate("people.filmography.order.recentWord"),
      label: translate("people.filmography.order.recentLabel"),
    },
    {
      value: "oldest",
      word: translate("people.filmography.order.oldestWord"),
      label: translate("people.filmography.order.oldestLabel"),
    },
    {
      value: "popular",
      word: translate("people.filmography.order.popularWord"),
      label: translate("people.filmography.order.popularLabel"),
    },
  ] as const satisfies ReadonlyArray<{ value: CreditOrder; word: string; label: string }>;

// Decades follow the server's order; popularity has no timeline, so it's one flat group.
export const toCreditGroups = (credits: PersonCreditItem[], order: CreditOrder): CreditDecade[] =>
  order === "popular"
    ? [{ label: translate("people.filmography.decades.mostPopular"), credits }]
    : toDecades(credits);

// Decade groups in the order credits arrive (newest or oldest first); undated titles go last.
export const toDecades = (credits: PersonCreditItem[]): CreditDecade[] => {
  const decades: CreditDecade[] = [];
  const undated: PersonCreditItem[] = [];
  for (const credit of credits) {
    if (credit.releaseYear === null) {
      undated.push(credit);
      continue;
    }
    const decade = Math.floor(credit.releaseYear / 10) * 10;
    const label = formatDecadeLabel(decade);
    const current = decades.find((decade) => decade.label === label);
    if (current) current.credits.push(credit);
    else decades.push({ label, credits: [credit] });
  }
  return undated.length > 0
    ? [...decades, { label: translate("people.filmography.decades.undated"), credits: undated }]
    : decades;
};
