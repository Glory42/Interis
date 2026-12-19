import { useRef, useState, type MouseEvent } from "react";
import { Link } from "@tanstack/react-router";
import { BrandMark } from "@/components/layout/BrandMark";
import { stepLogoTaps, type LogoTapState } from "@/features/easter-eggs/logo-taps";
import { useUnlockSecretTheme } from "@/features/easter-eggs/useUnlockSecretTheme";
import { cn } from "@/lib/utils";

export const NavbarBrand = () => {
  const tapStateRef = useRef<LogoTapState>({ count: 0, lastTapAt: 0 });
  const [spinCount, setSpinCount] = useState(0);
  const unlockSecretTheme = useUnlockSecretTheme();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const result = stepLogoTaps(tapStateRef.current, Date.now());
    tapStateRef.current = result.state;
    // The first tap navigates as usual; the rest of a rapid combo stays put.
    if (result.spin || result.unlock || result.state.count > 1) {
      event.preventDefault();
    }
    if (result.spin) {
      setSpinCount((count) => count + 1);
    }
    if (result.unlock) {
      unlockSecretTheme();
    }
  };

  return (
    <div className="shrink-0">
      <Link
        to="/"
        viewTransition
        onClick={handleClick}
        className="group -my-3 flex shrink-0 touch-manipulation items-center gap-2 py-3 select-none"
      >
        <span key={spinCount} className={cn("brand-mark relative inline-flex shrink-0", spinCount > 0 && "brand-reel-spin")}>
          <BrandMark className="h-4 w-4 shrink-0" />
        </span>
        <span className="font-mono text-[11px] font-extrabold tracking-widest text-foreground/80 transition-colors group-hover:text-foreground">
          Interis
        </span>
      </Link>
    </div>
  );
};
