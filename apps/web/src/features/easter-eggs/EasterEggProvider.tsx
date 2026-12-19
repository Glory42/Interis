import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { IntermissionOverlay } from "@/features/easter-eggs/IntermissionOverlay";
import {
  EasterEggContext,
  type EasterEggContextValue,
} from "@/features/easter-eggs/easter-eggs-context";
import { stepKonamiCode, stepWordCode } from "@/features/easter-eggs/word-code";

const isEditableTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName;
  return (
    target.isContentEditable ||
    tagName === "INPUT" ||
    tagName === "TEXTAREA" ||
    tagName === "SELECT"
  );
};

const hasOpenModal = (): boolean =>
  document.querySelector('[role="dialog"][aria-modal="true"], [data-layout]') !== null;

type EasterEggProviderProps = {
  children: ReactNode;
};

// Owns the intermission overlay and the typed codes that summon it ("reel" or the Konami code).
export const EasterEggProvider = ({ children }: EasterEggProviderProps) => {
  const [isIntermissionOpen, setIsIntermissionOpen] = useState(false);

  const showIntermission = useCallback(() => {
    setIsIntermissionOpen(true);
  }, []);

  const closeIntermission = useCallback(() => {
    setIsIntermissionOpen(false);
  }, []);

  useEffect(() => {
    if (isIntermissionOpen) {
      return;
    }

    let wordBuffer = "";
    let konamiProgress = 0;

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        isEditableTarget(event.target) ||
        hasOpenModal()
      ) {
        return;
      }

      const word = stepWordCode(wordBuffer, event.key);
      wordBuffer = word.buffer;
      const konami = stepKonamiCode(konamiProgress, event.key);
      konamiProgress = konami.progress;

      if (word.matched || konami.matched) {
        wordBuffer = "";
        konamiProgress = 0;
        showIntermission();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isIntermissionOpen, showIntermission]);

  const value = useMemo<EasterEggContextValue>(
    () => ({ showIntermission, isIntermissionOpen }),
    [showIntermission, isIntermissionOpen],
  );

  return (
    <EasterEggContext.Provider value={value}>
      {children}
      {isIntermissionOpen ? <IntermissionOverlay onClose={closeIntermission} /> : null}
    </EasterEggContext.Provider>
  );
};
