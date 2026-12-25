import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { LEGAL_CONTROLLER } from "../controller";
import { getLegalDocument } from "../registry";
import type { LegalDocument } from "../types";

type LegalDocumentPageProps = {
  document: LegalDocument;
};

export const LegalDocumentPage = ({ document }: LegalDocumentPageProps) => {
  const { t } = useTranslation();
  const languageLabel =
    document.language === "tr"
      ? t("legal.page.languageTurkish")
      : t("legal.page.languageEnglish");

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <header className="border-b border-[color:var(--line)] pb-6">
        <p className="mono-meta uppercase text-muted-foreground">
          {t("legal.page.metaLine", {
            language: languageLabel,
            version: document.version,
            effectiveDate: document.effectiveDate,
          })}
        </p>
        <h1 className="display-2 mt-2 text-foreground">{document.title}</h1>
        <p className="body mt-3 max-w-2xl text-muted-foreground">{document.description}</p>
      </header>

      <div className="mt-6 space-y-3">
        {document.intro.map((paragraph) => (
          <p key={paragraph} className="body text-foreground/90">
            {paragraph}
          </p>
        ))}
      </div>

      <nav aria-label={t("legal.page.contents")} className="surface-card mt-8 p-4">
        <p className="mono-meta uppercase text-muted-foreground">{t("legal.page.contents")}</p>
        <ol className="mt-2 grid gap-1 sm:grid-cols-2">
          {document.sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="body-s text-muted-foreground hover:text-primary hover:underline">
                {section.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <article className="mt-8 space-y-8">
        {document.sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-20">
            <h2 className="display-4 text-foreground">{section.heading}</h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="body mt-3 text-foreground/85">
                {paragraph}
              </p>
            ))}
            {section.bullets ? (
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {section.bullets.map((bullet) => (
                  <li key={bullet} className="body-s text-foreground/85">
                    {bullet}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </article>

      <footer className="surface-card mt-10 space-y-4 p-5">
        <div>
          <p className="mono-meta uppercase text-muted-foreground">{t("legal.page.contact")}</p>
          <p className="body-s mt-1 text-foreground">
            {`${LEGAL_CONTROLLER.name} · `}
            <a href={`mailto:${LEGAL_CONTROLLER.email}`} className="text-primary hover:underline">
              {LEGAL_CONTROLLER.email}
            </a>
          </p>
        </div>
        <div>
          <p className="mono-meta uppercase text-muted-foreground">{t("legal.page.related")}</p>
          <ul className="mt-2 space-y-1.5">
            {document.related.map((related) => {
              const target = getLegalDocument(related.id);
              return (
                <li key={related.id}>
                  <Link to={target.path} className="body-s text-primary hover:underline" viewTransition>
                    {`${target.label} — ${related.note}`}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </footer>
    </div>
  );
};
