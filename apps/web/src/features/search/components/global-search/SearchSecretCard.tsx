import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Clapperboard, Flower2, Projector } from "lucide-react";
import type { SearchSecret } from "./search-secrets";

type SearchSecretCardProps = {
  secret: SearchSecret;
  onShowIntermission: () => void;
};

const SecretCard = ({ children }: { children: React.ReactNode }) => {
  const { t } = useTranslation();
  return (
    <aside
      aria-label={t("search.secrets.aria")}
      className="mx-4 my-2 rounded-[3px] border border-[color:var(--line)] bg-card/50 p-3"
    >
      {children}
    </aside>
  );
};

// The little surprises hiding behind specific searches.
export const SearchSecretCard = ({ secret, onShowIntermission }: SearchSecretCardProps) => {
  const { t } = useTranslation();

  if (secret === "rosebud") {
    return (
      <SecretCard>
        <p className="kicker flex items-center gap-1.5 text-primary">
          <Flower2 aria-hidden className="size-3.5" />
          {t("search.secrets.kicker")}
        </p>
        <p className="mt-1 font-serif text-lg italic text-foreground">{t("search.secrets.rosebudTitle")}</p>
        <p className="body-s mt-0.5 text-muted-foreground">{t("search.secrets.rosebudBody")}</p>
      </SecretCard>
    );
  }

  if (secret === "intermission") {
    return (
      <SecretCard>
        <p className="kicker flex items-center gap-1.5 text-primary">
          <Clapperboard aria-hidden className="size-3.5" />
          {t("search.secrets.kicker")}
        </p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">{t("search.secrets.intermissionTitle")}</p>
            <p className="body-s text-muted-foreground">{t("search.secrets.intermissionBody")}</p>
          </div>
          <button
            type="button"
            onClick={onShowIntermission}
            className="mono-meta inline-flex min-h-10 shrink-0 items-center justify-center rounded-[3px] border border-[color:var(--line-strong)] px-2.5 py-1.5 uppercase text-foreground transition-colors hover:border-[color:var(--primary)] hover:text-primary"
          >
            {t("search.secrets.intermissionAction")}
          </button>
        </div>
      </SecretCard>
    );
  }

  return (
    <SecretCard>
      <p className="kicker flex items-center gap-1.5 text-primary">
        <Projector aria-hidden className="size-3.5" />
        {t("search.secrets.kicker")}
      </p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">{t("search.secrets.boothTitle")}</p>
          <p className="body-s text-muted-foreground">{t("search.secrets.boothBody")}</p>
        </div>
        <Link
          to="/projection-booth"
          viewTransition
          className="mono-meta inline-flex min-h-10 shrink-0 items-center justify-center rounded-[3px] border border-[color:var(--line-strong)] px-2.5 py-1.5 uppercase text-foreground transition-colors hover:border-[color:var(--primary)] hover:text-primary"
        >
          {t("search.secrets.boothAction")}
        </Link>
      </div>
    </SecretCard>
  );
};
