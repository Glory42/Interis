import { type ReactNode, useEffect } from "react";
import { I18nextProvider } from "react-i18next";
import { i18n } from "./i18n";
import { useLocale } from "./useLocale";

export const LocaleProvider = ({ children }: { children: ReactNode }) => {
  const locale = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
    if (i18n.language !== locale) {
      void i18n.changeLanguage(locale);
    }
  }, [locale]);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
};
