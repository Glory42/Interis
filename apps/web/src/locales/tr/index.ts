import type { EnglishCatalogue } from "../en";
import type { WidenStrings } from "../types";
import { trAuth } from "./auth";
import { trCommon } from "./common";
import { trLanding } from "./landing";
import { trLegal } from "./legal";
import { trMedia } from "./media";
import { trNav } from "./nav";
import { trSettings } from "./settings";

export const tr = {
  common: trCommon,
  media: trMedia,
  nav: trNav,
  auth: trAuth,
  settings: trSettings,
  legal: trLegal,
  landing: trLanding,
} as const satisfies WidenStrings<EnglishCatalogue>;
