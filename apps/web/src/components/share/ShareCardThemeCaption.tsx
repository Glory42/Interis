import type { ShareImageThemeOption } from "./share-types";

type ShareCardThemeCaptionProps = {
  themes: readonly ShareImageThemeOption[];
  selectedId: string;
};

export const ShareCardThemeCaption = ({
  themes,
  selectedId,
}: ShareCardThemeCaptionProps) => {
  const currentIndex = Math.max(
    0,
    themes.findIndex((theme) => theme.id === selectedId),
  );
  const current = themes[currentIndex] ?? themes[0];
  if (!current) return null;
  return (
    <div
      aria-live="polite"
      className="flex min-h-8 items-center justify-center gap-1.5 font-mono text-[9px] font-semibold tracking-[0.06em] text-foreground uppercase sm:justify-start"
    >
      {current.swatches.length > 0 ? (
        <span aria-hidden className="flex shrink-0 -space-x-0.5">
          {current.swatches.slice(0, 3).map((color, index) => (
            <i
              key={`${current.id}-${index}`}
              className="size-2.5 rounded-full border border-[color:var(--line-strong)]"
              style={{ backgroundColor: color }}
            />
          ))}
        </span>
      ) : null}
      <span className="truncate">{current.label}</span>
      {themes.length > 1 ? (
        <span className="shrink-0 text-[8px] font-medium text-muted-foreground">
          {currentIndex + 1}/{themes.length}
        </span>
      ) : null}
    </div>
  );
};
