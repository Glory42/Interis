import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { getActiveLocale } from "@/features/locale/locale-store";
import { getLegalDocument, getLegalDocumentForLocale } from "../registry";

type LegalConsentNoticeProps = {
  accepted: boolean;
  onAcceptedChange: (accepted: boolean) => void;
};

export const LegalConsentNotice = ({ accepted, onAcceptedChange }: LegalConsentNoticeProps) => {
  const { t } = useTranslation();
  const locale = getActiveLocale();
  const terms = getLegalDocumentForLocale("terms", locale);
  const privacy = getLegalDocumentForLocale("privacy", locale);
  const kvkk = getLegalDocument("kvkk");

  return (
    <div className="space-y-1.5">
      <label className="body-s flex items-start gap-2 text-foreground">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(event) => onAcceptedChange(event.target.checked)}
          className="mt-0.5 size-3.5 accent-[color:var(--primary)]"
          required
        />
        <span>{t("auth.legalConsent.checkbox")}</span>
      </label>
      <p className="body-s text-muted-foreground">
        {t("auth.legalConsent.readOur")}
        <Link to={terms.path} className="text-primary hover:underline">
          {terms.title}
        </Link>
        {", "}
        <Link to={privacy.path} className="text-primary hover:underline">
          {privacy.title}
        </Link>
        {t("auth.legalConsent.and")}
        <Link to={kvkk.path} className="text-primary hover:underline">
          {kvkk.title}
        </Link>
        {t("auth.legalConsent.period")}
      </p>
    </div>
  );
};
