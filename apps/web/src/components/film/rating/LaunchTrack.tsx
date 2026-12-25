import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { cssVariables } from "@/lib/css-variables";
import { formatNumber } from "@/lib/format-locale";
import { RatingGlyph } from "@/components/film/rating/RatingGlyph";
import { useIsRedRoomTheme } from "@/features/theme/useIsRedRoomTheme";
import { cn } from "@/lib/utils";

const MIN = 0.5;
const MAX = 10;
const STEP = 0.5;

type LaunchTrackProps = {
  value: number | null;
  // Fires once per gesture: on pointer release, on arrow-key release, or on clear.
  onCommit: (next: number | null) => void;
  disabled?: boolean;
  // Module colour (film or TV); defaults to the theme's action colour.
  accentColor?: string;
  size?: "md" | "sm";
  ariaLabel?: string;
  // Show "Saved 7.5 ✓" after a commit, for controls that write straight to the API.
  confirmSaves?: boolean;
  // "scale" swaps the score readout for 0–10 labels, for panels that show the score themselves.
  footer?: "status" | "scale";
  className?: string;
};

const snap = (ratio: number): number =>
  Math.max(MIN, Math.min(MAX, Math.round(Math.max(0, Math.min(1, ratio)) * 20) / 2));

// The rocket rating input: a horizontal launch track that saves on release, with no Save button.
export const LaunchTrack = ({
  value,
  onCommit,
  disabled = false,
  accentColor = "var(--primary)",
  size = "md",
  ariaLabel,
  confirmSaves = false,
  footer = "status",
  className,
}: LaunchTrackProps) => {
  const { t } = useTranslation();
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  // Set once a drag leaves the score it started on, so a plain tap on the current score clears it.
  const hasMovedRef = useRef(false);
  const [draft, setDraft] = useState<number | null>(value);
  const [savedValue, setSavedValue] = useState<number | null | undefined>(undefined);
  const [burst, setBurst] = useState<{ id: number; kind: "ten" | "half" } | null>(null);
  const burstIdRef = useRef(0);
  const isRedRoomTheme = useIsRedRoomTheme();

  // Follow outside changes (another save, a refetch) without an effect.
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    setDraft(value);
  }

  useEffect(() => {
    if (!burst) return;
    const timer = window.setTimeout(() => setBurst(null), 2400);
    return () => window.clearTimeout(timer);
  }, [burst]);

  const triggerBurst = (kind: "ten" | "half") => {
    burstIdRef.current += 1;
    setBurst({ id: burstIdRef.current, kind });
  };

  const commit = (next: number | null) => {
    if (next === value) return;
    // Ten rockets leave the pad; a half star gets a shrug.
    if (next === MAX) {
      triggerBurst("ten");
    } else if (next === MIN) {
      triggerBurst("half");
    }
    onCommit(next);
    setSavedValue(next);
  };

  const valueAt = (clientX: number): number => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return MIN;
    return snap((clientX - rect.left) / rect.width);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    setSavedValue(undefined);
    hasMovedRef.current = false;
    setDraft(valueAt(event.clientX));
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || disabled) return;
    const next = valueAt(event.clientX);
    if (next !== draft) hasMovedRef.current = true;
    setDraft(next);
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setIsDragging(false);
    const next = valueAt(event.clientX);
    const isTapOnCurrent = !hasMovedRef.current && next === value;
    setDraft(isTapOnCurrent ? null : next);
    commit(isTapOnCurrent ? null : next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const current = draft ?? 0;
    const keyed: Record<string, number | null> = {
      ArrowRight: Math.min(MAX, current + STEP),
      ArrowUp: Math.min(MAX, current + STEP),
      ArrowLeft: current - STEP >= MIN ? current - STEP : null,
      ArrowDown: current - STEP >= MIN ? current - STEP : null,
      Home: MIN,
      End: MAX,
    };
    if (event.key in keyed) {
      event.preventDefault();
      setSavedValue(undefined);
      setDraft(keyed[event.key]);
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      setDraft(null);
      commit(null);
    }
  };

  // Holding an arrow key repeats keydown; save once, on release.
  const onKeyUp = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!disabled && ["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown", "Home", "End"].includes(event.key)) {
      commit(draft);
    }
  };

  const fill = draft === null ? 0 : (draft / MAX) * 100;
  const isSmall = size === "sm";
  const draftLabel = draft === null ? null : formatNumber(draft);
  const draftOneDecimal =
    draft === null
      ? null
      : formatNumber(draft, {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });

  return (
    <div
      className={cn("relative select-none", isSmall ? "w-32" : "w-full max-w-72", className)}
      style={cssVariables({ "--launch-accent": accentColor })}
    >
      <div
        ref={trackRef}
        role="slider"
        aria-label={ariaLabel ?? t("shared.rating.ariaLabel")}
        aria-valuemin={0}
        aria-valuemax={MAX}
        aria-valuenow={draft ?? 0}
        aria-valuetext={
          draftLabel === null
            ? t("shared.rating.notRated")
            : t("shared.rating.valueOfTen", { value: draftLabel })
        }
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        className={cn(
          "relative touch-none outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          isSmall ? "h-6" : "h-9",
          disabled ? "cursor-not-allowed opacity-40" : "cursor-ew-resize",
        )}
      >
        <div className="absolute inset-x-0 top-1/2 border-t-2 border-[color:var(--line)]" />
        <div className="absolute inset-x-0 top-1/2 h-3.5 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,var(--line-strong)_0_1px,transparent_1px_calc(10%-0.1px))]" />
        <div
          className={cn("absolute top-1/2 left-0 h-1.5 -translate-y-1/2 rounded-sm", !isDragging && "transition-[width] duration-150")}
          style={{
            width: `${fill}%`,
            background: "linear-gradient(90deg, transparent, var(--launch-accent))",
            boxShadow: "0 0 10px color-mix(in srgb, var(--launch-accent) 60%, transparent)",
          }}
        />
        <RatingGlyph
          className={cn(
            "absolute top-1/2 fill-current",
            isSmall ? "size-4" : "size-6",
            !isDragging && "transition-[left] duration-150",
          )}
          style={{
            left: `${fill}%`,
            transform: isRedRoomTheme ? "translate(-50%, -50%)" : "translate(-50%, -50%) rotate(45deg)",
            color: draft === null ? "var(--line-strong)" : "var(--launch-accent)",
          }}
        />
        {isDragging && draft !== null ? (
          <span
            aria-hidden
            className="absolute -top-4 -translate-x-1/2 rounded-sm px-1 font-mono text-[11px] font-bold text-primary-foreground"
            style={{ left: `${fill}%`, background: "var(--launch-accent)" }}
          >
            {draft.toFixed(1)}
          </span>
        ) : null}
      </div>

      {isSmall ? null : footer === "scale" ? (
        <div aria-hidden className="mt-0.5 flex justify-between font-mono text-[9px] text-muted-foreground/70">
          {[0, 2, 4, 6, 8, 10].map((mark) => (
            <span key={mark}>{mark}</span>
          ))}
        </div>
      ) : (
        <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
          <span>
            {draftOneDecimal === null
              ? isRedRoomTheme
                ? t("shared.rating.notRatedDragRedRoom")
                : t("shared.rating.notRatedDrag")
              : confirmSaves && savedValue === draft
                ? t("shared.rating.saved", { value: draftOneDecimal })
                : `${draftOneDecimal} / 10`}
          </span>
          {draft !== null && !disabled ? (
            <button
              type="button"
              onClick={() => {
                setDraft(null);
                commit(null);
              }}
              className="underline-offset-2 hover:text-foreground hover:underline"
            >
              {t("shared.rating.clear")}
            </button>
          ) : null}
        </div>
      )}

      {burst ? (
        <div key={burst.id} className="pointer-events-none absolute inset-0">
          {burst.kind === "ten" ? (
            <>
              <span aria-hidden>
                {[-30, -18, -6, 6, 18, 30, 0].map((dx) => (
                  <RatingGlyph
                    key={dx}
                    className="rocket-burst-rocket absolute top-1/2 size-4 fill-current text-[color:var(--launch-accent)]"
                    style={{
                      left: `${50 + dx}%`,
                      ...cssVariables({
                        "--rocket-dx": `${dx * 1.4}px`,
                        "--rocket-delay": `${Math.abs(dx) * 2}ms`,
                      }),
                    }}
                  />
                ))}
              </span>
              <span
                role="status"
                className="rocket-burst-label absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] text-primary-foreground uppercase"
                style={{ background: "var(--launch-accent)" }}
              >
                {isRedRoomTheme
                  ? t("shared.rating.tenLit")
                  : t("shared.rating.tenOrbit")}
              </span>
            </>
          ) : (
            <span
              role="status"
              className="rocket-burst-label absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[2px] border border-[color:var(--line-strong)] bg-background px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.08em] text-muted-foreground uppercase"
            >
              {t("shared.rating.half")}
            </span>
          )}
        </div>
      ) : null}
    </div>
  );
};
