import { Link } from "@tanstack/react-router";
import { getLegalDocument } from "../registry";

type LegalConsentNoticeProps = {
  accepted: boolean;
  onAcceptedChange: (accepted: boolean) => void;
};

export const LegalConsentNotice = ({ accepted, onAcceptedChange }: LegalConsentNoticeProps) => {
  const terms = getLegalDocument("terms");
  const privacy = getLegalDocument("privacy");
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
        <span>I am at least 16 years old and accept the Terms of Service.</span>
      </label>
      <p className="body-s text-muted-foreground">
        {"Read our "}
        <Link to={terms.path} className="text-primary hover:underline">
          {terms.title}
        </Link>
        {", "}
        <Link to={privacy.path} className="text-primary hover:underline">
          {privacy.title}
        </Link>
        {" and "}
        <Link to={kvkk.path} className="text-primary hover:underline">
          {kvkk.title}
        </Link>
        {"."}
      </p>
    </div>
  );
};
