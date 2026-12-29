import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import type { ShareImageThemeOption } from "./share-types";

type ShareCardPreviewProps = {
  alt: string;
  imageUrl?: string | null;
  imageThemes: readonly ShareImageThemeOption[];
  selectedThemeId: string;
  onSelectTheme: (id: string) => void;
  imageUrlForTheme?: (themeId: string) => string | null;
  failed: boolean;
  onError: () => void;
};

const THEME_IMAGE_HEIGHT = "h-[26dvh] md:h-[320px]";
const SINGLE_IMAGE_HEIGHT = "h-[30dvh] md:h-[min(56dvh,504px)]";

export const ShareCardPreview = ({
  alt,
  imageUrl,
  imageThemes,
  selectedThemeId,
  onSelectTheme,
  imageUrlForTheme,
  failed,
  onError,
}: ShareCardPreviewProps) => {
  const { t } = useTranslation();
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [slideDirection, setSlideDirection] = useState<
    "next" | "prev" | null
  >(null);
  const hasThemePicker =
    imageThemes.length > 0 && typeof imageUrlForTheme === "function";
  const currentIndex = Math.max(
    0,
    imageThemes.findIndex((theme) => theme.id === selectedThemeId),
  );
  const current = hasThemePicker
    ? (imageThemes[currentIndex] ?? imageThemes[0])
    : undefined;
  const resolvedUrl =
    hasThemePicker && imageUrlForTheme
      ? imageUrlForTheme(current?.id ?? selectedThemeId)
      : imageUrl;
  const hasMultipleThemes = hasThemePicker && imageThemes.length > 1;
  const step = (delta: number) => {
    if (!hasMultipleThemes) return;
    const nextIndex =
      (currentIndex + delta + imageThemes.length) % imageThemes.length;
    const next = imageThemes[nextIndex];
    if (next) {
      setSlideDirection(delta < 0 ? "prev" : "next");
      onSelectTheme(next.id);
    }
  };
  const prevTheme = hasMultipleThemes
    ? imageThemes[(currentIndex - 1 + imageThemes.length) % imageThemes.length]
    : undefined;
  const nextTheme = hasMultipleThemes
    ? imageThemes[(currentIndex + 1) % imageThemes.length]
    : undefined;

  if (failed || !resolvedUrl) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 text-muted-foreground",
            hasThemePicker ? THEME_IMAGE_HEIGHT : SINGLE_IMAGE_HEIGHT,
          )}
        >
          <ImageOff aria-hidden className="size-6" />
          <span className="mono-meta text-[9px] uppercase">
            {t("shared.share.imageFailed")}
          </span>
        </div>
      </div>
    );
  }

  if (!hasThemePicker) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <img
          src={resolvedUrl}
          alt={alt}
          onError={onError}
          className={cn(
            "w-auto max-w-full rounded-[2px] object-contain shadow-[0_18px_36px_-24px_color-mix(in_srgb,var(--background)_85%,transparent)]",
            SINGLE_IMAGE_HEIGHT,
          )}
        />
      </div>
    );
  }

  const renderSideButton = (
    theme: ShareImageThemeOption | undefined,
    direction: "prev" | "next",
  ) => {
    if (!theme || !imageUrlForTheme) return null;
    const themeUrl = imageUrlForTheme(theme.id);
    if (!themeUrl) return null;
    const isPrev = direction === "prev";
    return (
      <button
        type="button"
        aria-label={t(
          isPrev ? "shared.share.previousTheme" : "shared.share.nextTheme",
        )}
        onClick={() => step(isPrev ? -1 : 1)}
        className="group relative h-[26dvh] max-w-[72px] min-w-0 flex-1 basis-0 overflow-hidden rounded-[2px] opacity-45 transition-opacity hover:opacity-85 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:h-[320px] md:max-w-none"
      >
        <img
          src={themeUrl}
          alt=""
          aria-hidden
          draggable={false}
          loading="lazy"
          decoding="async"
          onError={(event) => {
            event.currentTarget.style.visibility = "hidden";
          }}
          className={cn(
            "absolute inset-y-0 h-full w-auto max-w-none object-cover",
            isPrev ? "right-0" : "left-0",
          )}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[color:var(--line)] bg-background/85 text-foreground shadow-sm backdrop-blur-sm transition-colors group-hover:border-primary/60 group-hover:text-primary"
        >
          {isPrev ? (
            <ChevronLeft className="size-3.5" />
          ) : (
            <ChevronRight className="size-3.5" />
          )}
        </span>
      </button>
    );
  };

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div
        className="relative flex w-full items-center justify-center gap-1.5"
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current = touch
            ? { x: touch.clientX, y: touch.clientY }
            : null;
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          touchStart.current = null;
          const touch = event.changedTouches[0];
          if (!start || !touch) return;
          const deltaX = touch.clientX - start.x;
          const deltaY = touch.clientY - start.y;
          if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) {
            return;
          }
          step(deltaX < 0 ? 1 : -1);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(-1);
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            step(1);
          }
        }}
      >
        {renderSideButton(prevTheme, "prev")}
        <img
          key={current?.id ?? resolvedUrl}
          src={resolvedUrl}
          alt={alt}
          onError={onError}
          className={cn(
            "relative z-10 w-auto max-w-full shrink-0 rounded-[2px] object-contain shadow-[0_18px_36px_-24px_color-mix(in_srgb,var(--background)_85%,transparent)]",
            THEME_IMAGE_HEIGHT,
            slideDirection === "next" && "animate-share-card-next",
            slideDirection === "prev" && "animate-share-card-prev",
          )}
        />
        {renderSideButton(nextTheme, "next")}
      </div>
    </div>
  );
};
