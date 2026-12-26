import type { ThemeDefinition } from "@/features/theme/theme-registry";
import { cn } from "@/lib/utils";

type ThemeSwatchProps = {
  theme: ThemeDefinition;
  className?: string;
};

// Two-tone dot: page background + accent, so themes stay recognisable at 16px.
export const ThemeSwatch = ({ theme, className }: ThemeSwatchProps) => (
  <svg viewBox="0 0 14 14" className={cn("shrink-0", className)} aria-hidden="true">
    <circle cx="7" cy="7" r="7" fill={theme.preview?.swatches[0] ?? "#000"} />
    <path d="M7 0 A7 7 0 0 1 7 14 Z" fill={theme.preview?.swatches[2] ?? "#fff"} />
    <circle
      cx="7"
      cy="7"
      r="7"
      fill="none"
      stroke="rgba(255,255,255,0.12)"
      strokeWidth="0.5"
    />
  </svg>
);
