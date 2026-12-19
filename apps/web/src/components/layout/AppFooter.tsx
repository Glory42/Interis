import { Link } from "@tanstack/react-router";
import { footerMotto } from "@/features/easter-eggs/late-show";
import { useIsRedRoomTheme } from "@/features/theme/useIsRedRoomTheme";

type AppFooterProps = {
  now?: Date;
};

// A slate strip on the navbar's grid: Interis left, the motto centred, links right.
// On phones the motto column is the flexible one and can wrap instead of crowding the links.
export const AppFooter = ({ now = new Date() }: AppFooterProps) => {
  const isRedRoomTheme = useIsRedRoomTheme();
  const motto = isRedRoomTheme ? "Merry screening · logged, not filtered" : footerMotto(now);

  return (
    <footer className="slate px-0">
      <div className="mx-auto grid w-full max-w-400 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <span>Interis</span>
        <span className="text-center">{motto}</span>
        <span className="flex items-center justify-end gap-1.5 whitespace-nowrap">
          <Link to="/developer" className="hover:text-white" viewTransition>
            Developer
          </Link>
          <span aria-hidden>·</span>
          <a href="https://docs.interis.gorkemkaryol.dev" target="_blank" rel="noreferrer" className="hover:text-white">
            Docs
          </a>
        </span>
      </div>
    </footer>
  );
};
