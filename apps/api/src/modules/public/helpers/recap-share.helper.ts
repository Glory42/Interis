import { createHash } from "node:crypto";
import { recapCardStats, recapHighlight } from "@interis/core";
import type { InterisWrap } from "../../interis-wrap/types/interis-wrap.types";

type RecapSummary = Pick<
  InterisWrap,
  "year" | "isPartialYear" | "depth" | "totals" | "topGenres" | "topDirectors" | "posterPaths"
>;

// Changes whenever anything on the card does, so a fresh card gets past every cache.
export const recapVersion = (recap: RecapSummary): string =>
  createHash("sha1")
    .update(JSON.stringify([recapCardStats(recap), recapHighlight(recap), recap.posterPaths, recap.isPartialYear]))
    .digest("hex")
    .slice(0, 10);
