import { Link } from "@tanstack/react-router";
import { Clapperboard, Flower2, Projector } from "lucide-react";
import type { SearchSecret } from "./search-secrets";

type SearchSecretCardProps = {
  secret: SearchSecret;
  onShowIntermission: () => void;
};

const SecretCard = ({ children }: { children: React.ReactNode }) => (
  <aside
    aria-label="Secret result"
    className="mx-4 my-2 rounded-[3px] border border-[color:var(--line)] bg-card/50 p-3"
  >
    {children}
  </aside>
);

// The little surprises hiding behind specific searches.
export const SearchSecretCard = ({ secret, onShowIntermission }: SearchSecretCardProps) => {
  if (secret === "rosebud") {
    return (
      <SecretCard>
        <p className="kicker flex items-center gap-1.5 text-primary">
          <Flower2 aria-hidden className="size-3.5" />
          A secret
        </p>
        <p className="mt-1 font-serif text-lg italic text-foreground">Rosebud…</p>
        <p className="body-s mt-0.5 text-muted-foreground">Some things you have to see for yourself.</p>
      </SecretCard>
    );
  }

  if (secret === "intermission") {
    return (
      <SecretCard>
        <p className="kicker flex items-center gap-1.5 text-primary">
          <Clapperboard aria-hidden className="size-3.5" />
          A secret
        </p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">Intermission</p>
            <p className="body-s text-muted-foreground">Stretch your legs — the reel&apos;s about to change.</p>
          </div>
          <button
            type="button"
            onClick={onShowIntermission}
            className="mono-meta inline-flex min-h-10 shrink-0 items-center justify-center rounded-[3px] border border-[color:var(--line-strong)] px-2.5 py-1.5 uppercase text-foreground transition-colors hover:border-[color:var(--primary)] hover:text-primary"
          >
            Roll the reel
          </button>
        </div>
      </SecretCard>
    );
  }

  return (
    <SecretCard>
      <p className="kicker flex items-center gap-1.5 text-primary">
        <Projector aria-hidden className="size-3.5" />
        A secret
      </p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">The Projection Booth</p>
          <p className="body-s text-muted-foreground">A secret list of films about the pictures, and the credits.</p>
        </div>
        <Link
          to="/projection-booth"
          viewTransition
          className="mono-meta inline-flex min-h-10 shrink-0 items-center justify-center rounded-[3px] border border-[color:var(--line-strong)] px-2.5 py-1.5 uppercase text-foreground transition-colors hover:border-[color:var(--primary)] hover:text-primary"
        >
          Open the booth
        </Link>
      </div>
    </SecretCard>
  );
};
