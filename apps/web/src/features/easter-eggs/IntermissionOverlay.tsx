import { useEffect, useRef, useState } from "react";
import { pickIntermissionTagline } from "@/features/easter-eggs/intermission-taglines";

type IntermissionPhase = "3" | "2" | "1" | "card";

const COUNTDOWN_STEP_MS = 750;
const CARD_MS = 4_200;
const REDUCED_CARD_MS = 2_800;

const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type IntermissionOverlayProps = {
  onClose: () => void;
};

// A full-screen reel change: 3 · 2 · 1 on the film leader, then an intermission card.
// Mounted only while open, so every open starts from a fresh leader.
export const IntermissionOverlay = ({ onClose }: IntermissionOverlayProps) => {
  const [phase, setPhase] = useState<IntermissionPhase>(() =>
    prefersReducedMotion() ? "card" : "3",
  );
  const [tagline] = useState<string>(() => pickIntermissionTagline());
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const timers: number[] = [];
    if (!reduced) {
      timers.push(window.setTimeout(() => setPhase("2"), COUNTDOWN_STEP_MS));
      timers.push(window.setTimeout(() => setPhase("1"), COUNTDOWN_STEP_MS * 2));
      timers.push(window.setTimeout(() => setPhase("card"), COUNTDOWN_STEP_MS * 3));
    }
    timers.push(
      window.setTimeout(
        onClose,
        reduced ? REDUCED_CARD_MS : COUNTDOWN_STEP_MS * 3 + CARD_MS,
      ),
    );

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const isCard = phase === "card";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Intermission"
      onClick={onClose}
      className="fixed inset-0 z-200 flex flex-col bg-black text-[#eeeeee]"
    >
      <div className="slate border-b border-[#1a1a1a]">
        <span>{isCard ? "Intermission" : "Reel change · leader"}</span>
        <span>{isCard ? "Back in a moment" : "00:00:00:00"}</span>
      </div>

      {isCard ? (
        <div className="animate-fade-up flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#8a8a8a]">Interis presents</p>
          <h2 className="font-serif text-5xl italic sm:text-7xl">Intermission</h2>
          <p className="body-s max-w-sm text-[#9a9a9a]">{tagline}</p>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onClose();
            }}
            className="mono-meta mt-2 inline-flex min-h-11 items-center justify-center rounded-[3px] border border-[#333333] px-4 py-1.5 uppercase tracking-[0.12em] text-[#dddddd] transition-colors hover:border-[#666666] hover:text-white"
          >
            Back to the film
          </button>
        </div>
      ) : (
        <div className="relative flex flex-1 items-center justify-center">
          <div className="duotone-grain pointer-events-none absolute inset-0" />
          <div className="relative flex items-center justify-center">
            <svg aria-hidden width="220" height="220" viewBox="0 0 120 120" className="shrink-0">
              <circle cx="60" cy="60" r="54" fill="none" stroke="#333333" strokeWidth="1.5" />
              <circle cx="60" cy="60" r="42" fill="none" stroke="#333333" />
              <path d="M60 0V120M0 60H120" stroke="#2a2a2a" />
              <g className="intermission-wedge">
                <path d="M60 6A54 54 0 0 1 114 60L60 60Z" fill="var(--primary)" opacity="0.3" />
              </g>
            </svg>
            <span
              key={phase}
              className="animate-fade-up absolute font-mono text-6xl font-bold text-[#eeeeee]"
            >
              {phase}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
