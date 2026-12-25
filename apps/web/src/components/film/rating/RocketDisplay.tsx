import { useTranslation } from "react-i18next";
import { RatingGlyph } from "@/components/film/rating/RatingGlyph";
import { formatNumber } from "@/lib/format-locale";
import { cn } from "@/lib/utils";

const rocketSizes = { sm: "size-3", md: "size-4", lg: "size-5" } as const;

type RocketDisplayProps = {
  rating: number | null;
  size?: keyof typeof rocketSizes;
  // row: ten rockets filled to the score. compact: one rocket and the number.
  variant?: "row" | "compact";
  className?: string;
};

const fillOf = (rating: number | null, index: number): number =>
  rating === null || Number.isNaN(rating) ? 0 : Math.max(0, Math.min(1, rating - index));

// The 1–10 score (0.5 steps). Rockets (or Red Room bulbs), never stars.
export const RocketDisplay = ({ rating, size = "md", variant = "row", className }: RocketDisplayProps) => {
  const { t } = useTranslation();
  const label =
    rating === null
      ? t("shared.rating.notRated")
      : t("shared.rating.valueOfTen", { value: formatNumber(rating) });

  if (variant === "compact") {
    return (
      <span aria-label={label} className={cn("inline-flex items-center gap-1 font-mono font-bold text-primary", className)}>
        <RatingGlyph className={rocketSizes[size]} />
        <span aria-hidden={rating === null}>
          {rating === null
            ? "—"
            : formatNumber(rating, {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
        </span>
      </span>
    );
  }

  return (
    <span role="img" aria-label={label} className={cn("inline-flex items-center gap-0.5", className)}>
      {Array.from({ length: 10 }, (_, index) => {
        const fill = fillOf(rating, index);
        return (
          <span key={index} aria-hidden className={cn("relative inline-flex shrink-0", rocketSizes[size])}>
            <RatingGlyph className={cn(rocketSizes[size], "fill-none text-[color:var(--line-strong)]")} />
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <RatingGlyph className={cn(rocketSizes[size], "fill-current text-primary")} />
            </span>
          </span>
        );
      })}
    </span>
  );
};
