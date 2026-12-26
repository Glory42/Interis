import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { SlidersHorizontal } from "lucide-react";
import { PreferencesQuickControls } from "@/features/preferences/components/PreferencesQuickControls";

// Guest-only preferences popover (landing, auth and other signed-out pages).
// AppNavbar remounts it per pathname, which closes it on navigation.
export const GuestPreferencesMenu = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuRef.current &&
        event.target instanceof Node &&
        !menuRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={menuRef} className="relative flex items-center self-stretch">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md px-2.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-muted-foreground uppercase transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:h-7"
      >
        <SlidersHorizontal aria-hidden className="size-4 sm:size-3.5" />
        <span className="sr-only sm:not-sr-only">{t("preferences.title")}</span>
      </button>

      {isOpen ? (
        <div
          role="dialog"
          aria-label={t("preferences.title")}
          className="absolute right-0 top-[calc(100%+4px)] z-50 w-[min(16rem,calc(100vw-2rem))] rounded-xl border bg-popover/95 p-3 backdrop-blur-md animate-fade-up"
          style={{ borderColor: "color-mix(in srgb, var(--primary) 30%, transparent)" }}
        >
          <PreferencesQuickControls />
        </div>
      ) : null}
    </div>
  );
};
