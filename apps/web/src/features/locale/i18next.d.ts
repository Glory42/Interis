import type { en } from "@/locales/en";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    returnNull: false;
    strictInterpolationChecks: false;
    resources: {
      translation: typeof en;
    };
  }
}
