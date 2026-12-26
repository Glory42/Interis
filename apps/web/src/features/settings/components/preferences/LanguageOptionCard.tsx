import type { Locale } from "@interis/contracts";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type LanguageOptionCardProps = {
  locale: Locale;
  name: string;
  tagline: string;
  isCurrent: boolean;
  disabled: boolean;
  onSelect: () => void;
};

export const LanguageOptionCard = ({
  locale,
  name,
  tagline,
  isCurrent,
  disabled,
  onSelect,
}: LanguageOptionCardProps) => (
  <button
    type="button"
    aria-pressed={isCurrent}
    disabled={disabled}
    onClick={onSelect}
    className={cn(
      "flex w-full items-center gap-3 rounded-[4px] border bg-[color-mix(in_srgb,var(--surface)_24%,transparent)] p-3 text-left transition-[border-color,box-shadow] disabled:cursor-wait",
      isCurrent
        ? "border-[color:color-mix(in_srgb,var(--primary)_68%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--primary)_55%,transparent)]"
        : "border-[color:var(--line)] hover:border-[color:var(--line-strong)]",
    )}
  >
    <span
      aria-hidden
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-[3px] border font-mono text-[10px] font-semibold tracking-[0.08em]",
        isCurrent
          ? "border-[color:color-mix(in_srgb,var(--primary)_50%,transparent)] bg-primary/10 text-primary"
          : "border-[color:var(--line)] bg-[color:var(--surface)] text-muted-foreground",
      )}
    >
      {locale.toUpperCase()}
    </span>

    <span className="min-w-0 flex-1" lang={locale}>
      <span className="block font-display text-[15px] leading-tight font-bold text-foreground">
        {name}
      </span>
      <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
        {tagline}
      </span>
    </span>

    <span
      aria-hidden
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded-full border transition-colors",
        isCurrent
          ? "border-primary bg-primary text-primary-foreground"
          : "border-[color:var(--line-strong)]",
      )}
    >
      {isCurrent ? <Check className="size-2.5" strokeWidth={3} /> : null}
    </span>
  </button>
);
