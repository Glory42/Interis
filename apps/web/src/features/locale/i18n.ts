import i18n, { type ParseKeys, type TOptions } from "i18next";
import { initReactI18next } from "react-i18next";
import { LOCALES, type Locale } from "@interis/contracts";
import { en } from "@/locales/en";
import { tr } from "@/locales/tr";
import { getActiveLocale } from "./locale-store";

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    tr: { translation: tr },
  },
  lng: getActiveLocale(),
  fallbackLng: "en",
  supportedLngs: [...LOCALES],
  defaultNS: "translation",
  interpolation: { escapeValue: false },
  initAsync: false,
  returnNull: false,
  react: { useSuspense: false },
});

export { i18n };

export type TranslationKey = ParseKeys<"translation">;
export type TranslateOptions = TOptions;

export const translate = (
  key: TranslationKey,
  options?: TranslateOptions,
  locale: Locale = getActiveLocale(),
): string => {
  const fixedT = i18n.getFixedT(locale);
  const result = fixedT(key, options as never);
  return typeof result === "string" ? result : String(result);
};

export const changeI18nLanguage = (locale: Locale): void => {
  if (i18n.language !== locale) {
    void i18n.changeLanguage(locale);
  }
};
