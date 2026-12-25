import { enAuth } from "./auth";
import { enCommon } from "./common";
import { enLanding } from "./landing";
import { enLegal } from "./legal";
import { enMedia } from "./media";
import { enNav } from "./nav";
import { enSettings } from "./settings";

export const en = {
  common: enCommon,
  media: enMedia,
  nav: enNav,
  auth: enAuth,
  settings: enSettings,
  legal: enLegal,
  landing: enLanding,
} as const;

export type EnglishCatalogue = typeof en;
