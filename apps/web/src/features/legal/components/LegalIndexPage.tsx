import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { LEGAL_GROUPS } from "../registry";

export const LegalIndexPage = () => {
  const { t } = useTranslation();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <header className="border-b border-[color:var(--line)] pb-6">
        <h1 className="display-2 text-foreground">{t("legal.index.title")}</h1>
        <p className="body mt-3 max-w-2xl text-muted-foreground">
          {t("legal.index.description")}
        </p>
      </header>
      <div className="mt-8 space-y-10">
        {LEGAL_GROUPS.map((group) => {
          const headingId = `legal-${group.language}-heading`;
          return (
            <section key={group.language} aria-labelledby={headingId}>
              <h2 id={headingId} className="display-4 text-foreground">
                {t(
                  group.language === "en"
                    ? "legal.index.englishHeading"
                    : "legal.index.turkishHeading",
                )}
              </h2>
              <ul className="mt-4 space-y-4">
                {group.documents.map((document) => (
                  <li key={document.id}>
                    <Link
                      to={document.path}
                      className="body text-primary hover:underline"
                      viewTransition
                    >
                      {document.title}
                    </Link>
                    <p className="body-s mt-1 text-muted-foreground">{document.description}</p>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
};
