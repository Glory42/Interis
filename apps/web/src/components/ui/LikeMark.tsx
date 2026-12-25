import { Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

// SVG heart sized to the text: iOS Safari swaps the "♥" glyph for its red emoji.
export const LikeMark = ({ className }: { className?: string }) => {
  const { t } = useTranslation();
  return (
    <Heart
      role="img"
      aria-label={t("shared.liked.aria")}
      className={cn("inline-block size-[0.9em] shrink-0 fill-current align-[-0.1em] text-[color:var(--like)]", className)}
    />
  );
};
