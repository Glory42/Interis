import { ACCOUNTS } from "./accounts-data";
import { seedCatalog } from "./catalog";
import { createContext } from "./context";
import { seedFilms } from "./films";
import { FILM_CONTENT } from "./film-content-data";
import { seedLists } from "./lists";
import { LISTS } from "./lists-content-data";
import { seedSeries } from "./series";
import { SERIES_LOGS } from "./series-content-data";
import { SERIES_TRACKS } from "./series-tracks-data";
import { seedSocial } from "./social";
import { FOLLOWS, POSTS } from "./social-content-data";
import { seedTranslations } from "./translations";
import type { SeedDb } from "./types";
import { deleteSeedUsers, seedUsers } from "./users";

export type SeedSummary = {
  accounts: number;
  films: number;
  series: number;
  translations: number;
  filmLogs: number;
  seriesLogs: number;
  seriesTracks: number;
  standaloneReviews: number;
  lists: number;
  follows: number;
  posts: number;
  reviews: number;
  activities: number;
};

export const runSeed = async (
  db: SeedDb,
  now = new Date(),
  log: (message: string) => void = () => {},
): Promise<SeedSummary> => {
  log("Clearing previous local seed accounts (cascades their content)...");
  await deleteSeedUsers(db);

  log("Upserting deterministic film and TV catalog...");
  const catalog = await seedCatalog(db, now);
  const translations = await seedTranslations(db, catalog, now);
  const ctx = createContext(db, now, catalog);

  log("Creating accounts, profiles, top picks and watch goals...");
  await seedUsers(ctx);

  log("Writing film diary entries, reviews and interactions...");
  await seedFilms(ctx);

  log("Writing series logs, tracking progress and season/episode reviews...");
  await seedSeries(ctx);

  log("Writing lists, collaborators and list likes...");
  await seedLists(ctx);

  log("Writing follows, posts, review engagement and activity likes...");
  await seedSocial(ctx);

  const filmLogs = Object.values(FILM_CONTENT).reduce((sum, content) => sum + content.logs.length, 0);
  const seriesLogs = Object.values(SERIES_LOGS).reduce((sum, content) => sum + content.logs.length, 0);
  const seriesTracks = Object.values(SERIES_TRACKS).reduce(
    (sum, tracks) => sum + tracks.length,
    0,
  );
  const standaloneReviews =
    Object.values(FILM_CONTENT).reduce((sum, content) => sum + content.standaloneReviews.length, 0) +
    Object.values(SERIES_LOGS).reduce((sum, content) => sum + content.standaloneReviews.length, 0);

  return {
    accounts: ACCOUNTS.length,
    films: catalog.films.size,
    series: catalog.series.size,
    translations,
    filmLogs,
    seriesLogs,
    seriesTracks,
    standaloneReviews,
    lists: LISTS.length,
    follows: FOLLOWS.length,
    posts: POSTS.length,
    reviews: ctx.refs.reviews.length,
    activities: ctx.refs.activities.length,
  };
};
