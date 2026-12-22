import { Link } from "@tanstack/react-router";
import { footerMotto } from "@/features/easter-eggs/late-show";
import { useIsRedRoomTheme } from "@/features/theme/useIsRedRoomTheme";

type AppFooterProps = {
  now?: Date;
};

const productLinkClass = "text-white/60 transition-colors hover:text-white";
const legalLinkClass = "text-white/50 transition-colors hover:text-white/90";

// A two-tier slate footer: brand/motto/product links on the navbar grid,
// legal links in a quieter centered row below a hairline.
export const AppFooter = ({ now = new Date() }: AppFooterProps) => {
  const isRedRoomTheme = useIsRedRoomTheme();
  const motto = isRedRoomTheme ? "Merry screening · logged, not filtered" : footerMotto(now);

  return (
    <footer className="slate slate-footer">
      <div className="mx-auto w-full max-w-400 px-4">
        <div className="flex flex-col items-center gap-1.5 py-2.5 text-center sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:gap-3 sm:text-left">
          <span className="font-semibold text-white/90">Interis</span>
          <span className="text-white/55 sm:text-center">{motto}</span>
          <nav aria-label="Footer" className="flex items-center justify-center gap-3 sm:justify-end">
            <Link to="/developer" className={productLinkClass} viewTransition>
              Developer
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
              Docs
            </a>
          </nav>
        </div>
        <nav
          aria-label="Legal"
          className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 border-t border-white/10 py-1.5 text-[9px] tracking-[0.09em]"
        >
          <Link to="/legal/privacy" className={legalLinkClass} viewTransition>
            Privacy
          </Link>
          <span aria-hidden className="text-white/20">
            ·
          </span>
          <Link to="/legal/terms" className={legalLinkClass} viewTransition>
            Terms
          </Link>
          <span aria-hidden className="text-white/20">
            ·
          </span>
          <Link to="/legal/cookies" className={legalLinkClass} viewTransition>
            Cookies
          </Link>
          <span aria-hidden className="text-white/20">
            ·
          </span>
          <Link to="/legal/kvkk" className={legalLinkClass} viewTransition>
            KVKK
          </Link>
        </nav>
      </div>
    </footer>
  );
};
