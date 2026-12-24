import { useLayoutEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type ToggleOption<T extends string> = {
  value: T;
  label: string;
  icon: LucideIcon;
};

type AnimatedToggleTabsProps<T extends string> = {
  ariaLabel: string;
  options: ReadonlyArray<ToggleOption<T>>;
  value: T;
  onChange: (value: T) => void;
};

// Two-option form tabs with the same sliding underline as the profile tabs.
export const AnimatedToggleTabs = <T extends string>({
  ariaLabel,
  options,
  value,
  onChange,
}: AnimatedToggleTabsProps<T>) => {
  const tabRefs = useRef<Partial<Record<T, HTMLButtonElement | null>>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const activeElement = tabRefs.current[value];
      if (activeElement) {
        setIndicator({ left: activeElement.offsetLeft, width: activeElement.offsetWidth });
      }
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [value]);

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="relative flex border-b border-[color:var(--line-strong)]"
    >
      {options.map((option) => {
        const Icon = option.icon;
        const isActive = option.value === value;

        return (
          <button
            key={option.value}
            ref={(element) => {
              tabRefs.current[option.value] = element;
            }}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative z-10 flex flex-1 items-center justify-center gap-1.5 px-1 py-2.5 font-mono text-[9px] font-semibold tracking-[0.09em] uppercase transition-colors sm:py-2 sm:text-[10px]",
              isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon
              aria-hidden
              className={cn("size-3.5 shrink-0", isActive && "text-primary")}
            />
            <span>{option.label}</span>
          </button>
        );
      })}
      {indicator ? (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-0 h-0.5 bg-primary transition-[transform,width] duration-300 ease-in-out"
          style={{ transform: `translateX(${indicator.left}px)`, width: indicator.width }}
        />
      ) : null}
    </div>
  );
};
