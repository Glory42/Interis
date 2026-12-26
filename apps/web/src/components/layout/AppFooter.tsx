import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { LEGAL_FOOTER_LINKS } from "@/features/legal/registry";
import type { LegalDocumentId } from "@/features/legal/types";
import { isLateShow } from "@/features/easter-eggs/late-show";
import { useIsRedRoomTheme } from "@/features/theme/useIsRedRoomTheme";

type AppFooterProps = {
  now?: Date;
};

const productLinkClass = "text-white/60 transition-colors hover:text-white";
const legalLinkClass = "text-white/50 transition-colors hover:text-white/90";

const legalLabelKeys = {
  privacy: "common.footer.legalLabels.privacy",
  terms: "common.footer.legalLabels.terms",
  cookies: "common.footer.legalLabels.cookies",
  kvkk: "common.footer.legalLabels.kvkk",
  "privacy-tr": "common.footer.legalLabels.privacyTr",
  "terms-tr": "common.footer.legalLabels.termsTr",
  "cookies-tr": "common.footer.legalLabels.cookiesTr",
} as const satisfies Record<LegalDocumentId, string>;

// A two-tier slate footer: brand/motto/product links on the navbar grid,
// legal links in a quieter centered row below a hairline.
export const AppFooter = ({ now = new Date() }: AppFooterProps) => {
  const { t } = useTranslation();
  const isRedRoomTheme = useIsRedRoomTheme();
  const motto = isRedRoomTheme
    ? t("common.footer.mottoRedRoom")
    : isLateShow(now)
      ? t("common.footer.mottoLateShow")
      : t("common.footer.motto");

  return (
    <footer className="slate slate-footer">
      <div className="mx-auto w-full max-w-400 px-4">
        <div className="flex flex-col items-center gap-1.5 py-2.5 text-center sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:gap-3 sm:text-left">
          <span className="font-semibold text-white/90">{t("common.appName")}</span>
          <span className="text-white/55 sm:text-center">{motto}</span>
          <nav aria-label={t("common.footer.productNav")} className="flex items-center justify-center gap-3 sm:justify-end">
            <Link to="/developer" className={productLinkClass} viewTransition>
              {t("common.footer.developer")}
            </Link>
            <span aria-hidden className="text-white/25">
              ·
            </span>
            <a
              href="https://docs.interis.gorkemkaryol.dev"
              target="_blank"
              rel="noreferrer"
              className={productLinkClass}
            >
              {t("common.footer.docs")}
            </a>
          </nav>
        </div>
        <nav
          aria-label={t("common.footer.legalNav")}
          className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 border-t border-white/10 py-1.5 text-[9px] tracking-[0.09em]"
        >
          {LEGAL_FOOTER_LINKS.map((document, index) => (
            <Fragment key={document.id}>
              {index > 0 ? (
                <span aria-hidden className="text-white/20">
                  ·
                </span>
              ) : null}
              <Link to={document.path} className={legalLinkClass} viewTransition>
                {t(legalLabelKeys[document.id])}
              </Link>
            </Fragment>
          ))}
        </nav>
      </div>
    </footer>
  );
};
