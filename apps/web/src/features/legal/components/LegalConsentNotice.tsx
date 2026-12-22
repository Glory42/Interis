import { Link } from "@tanstack/react-router";

type LegalConsentNoticeProps = {
  accepted: boolean;
  onAcceptedChange: (accepted: boolean) => void;
};

export const LegalConsentNotice = ({ accepted, onAcceptedChange }: LegalConsentNoticeProps) => {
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
        <Link to="/legal/terms" className="text-primary hover:underline">
          Terms of Service
        </Link>
        {", "}
        <Link to="/legal/privacy" className="text-primary hover:underline">
          Privacy Policy
        </Link>
        {" and "}
        <Link to="/legal/kvkk" className="text-primary hover:underline">
          KVKK Aydınlatma Metni
        </Link>
        {"."}
      </p>
    </div>
  );
};
