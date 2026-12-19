import type { CSSProperties } from "react";
import { Rocket } from "lucide-react";
import { useIsRedRoomTheme } from "@/features/theme/useIsRedRoomTheme";

type RatingGlyphProps = {
  className?: string;
  style?: CSSProperties;
};

// A Christmas light bulb for the Red Room holiday print; keeps fill/stroke classes working like the rocket.
const HolidayBulb = ({ className, style }: RatingGlyphProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    data-rating-glyph="bulb"
    className={className}
    style={style}
  >
    <path d="M12 2v2" />
    <rect x="9.5" y="4" width="5" height="3" rx="1" />
    <circle cx="12" cy="14" r="6.5" />
  </svg>
);

// The score glyph: a rocket in every theme, a Christmas bulb in Red Room.
export const RatingGlyph = ({ className, style }: RatingGlyphProps) => {
  const isRedRoomTheme = useIsRedRoomTheme();

  return isRedRoomTheme ? (
    <HolidayBulb className={className} style={style} />
  ) : (
    <Rocket aria-hidden className={className} style={style} />
  );
};
