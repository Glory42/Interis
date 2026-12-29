// Pure Interis Wrap rules shared by the API, web page and story deck.

export const INTERIS_WRAP_MIN_YEAR = 2000;

export const DIRECTOR_TITLES_MIN_WATCHES = 2;

// The current calendar year in UTC, the latest one with an Interis Wrap.
export const currentInterisWrapYear = (now = new Date()): number => now.getUTCFullYear();

export const isValidInterisWrapYear = (year: number, now = new Date()): boolean =>
  Number.isInteger(year) &&
  year >= INTERIS_WRAP_MIN_YEAR &&
  year <= currentInterisWrapYear(now);

export const parseInterisWrapYearParam = (value: string, now = new Date()): number | null => {
  if (!/^\d{4}$/.test(value)) {
    return null;
  }
  const year = Number(value);
  return isValidInterisWrapYear(year, now) ? year : null;
};

export type InterisWrapSectionAvailability = {
  director: boolean;
  timeMachine: boolean;
  rhythm: boolean;
  taste: boolean;
  words: boolean;
};

type InterisWrapSectionInput = {
  topDirectors: readonly { count: number }[];
  directorTitles: readonly unknown[];
  viewingAge: number | null;
  pre1980Share: number | null;
  logsPerDay: readonly unknown[];
  ratings: { average: number | null };
  mostRewatched: unknown | null;
  reviews: { count: number };
  listsCreated: number;
  newFollowers: number;
};

// One eligibility rule set for the sections the stats page and story deck can show.
export const interisWrapSectionAvailability = (
  review: InterisWrapSectionInput,
): InterisWrapSectionAvailability => {
  const director = review.topDirectors[0];
  return {
    director:
      director !== undefined &&
      director.count >= DIRECTOR_TITLES_MIN_WATCHES &&
      review.directorTitles.length > 0,
    timeMachine: review.viewingAge !== null && review.pre1980Share !== null,
    rhythm: review.logsPerDay.length > 0,
    taste: review.ratings.average !== null || review.mostRewatched !== null,
    words: review.reviews.count > 0 || review.listsCreated > 0 || review.newFollowers > 0,
  };
};
