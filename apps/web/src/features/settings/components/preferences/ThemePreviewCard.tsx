import { useTranslation } from "react-i18next";
import { Check } from "lucide-react";
import { THEME_DESCRIPTION_KEYS } from "@/features/theme/theme-descriptions";
import type { ThemeDefinition } from "@/features/theme/theme-registry";
import { cn } from "@/lib/utils";

type ThemePreviewCardProps = {
  theme: ThemeDefinition;
  isCurrent: boolean;
  isDefault: boolean;
  disabled: boolean;
  onSelect: () => void;
};

export const ThemePreviewCard = ({
  theme,
  isCurrent,
  isDefault,
  disabled,
  onSelect,
}: ThemePreviewCardProps) => {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      aria-pressed={isCurrent}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex min-w-0 flex-col gap-2.5 rounded-[4px] border bg-[color-mix(in_srgb,var(--surface)_24%,transparent)] p-2.5 pb-3 text-left transition-[border-color,box-shadow] disabled:cursor-wait",
        isCurrent
          ? "border-[color:color-mix(in_srgb,var(--primary)_68%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--primary)_55%,transparent)]"
          : "border-[color:var(--line)] hover:border-[color:var(--line-strong)]",
      )}
    >
      <span
        data-theme-preview={theme.id}
        aria-hidden
        className="block overflow-hidden rounded-[2px] border border-[color:var(--line)] bg-[color:var(--background)] text-[color:var(--foreground)]"
      >
        <span className="flex items-center justify-between gap-1.5 bg-[color:var(--popover)] px-2.5 py-1.5 font-mono text-[6.5px] font-semibold tracking-[0.1em] text-[color:var(--muted-foreground)] uppercase">
          <span className="inline-flex items-center gap-1">
            <i className="block size-[5px] rounded-full bg-[color:var(--primary)]" />
            Interis
          </span>
          <span>{t("preferences.theme.preview.diary")}</span>
        </span>
        <span className="flex h-[78px] flex-col justify-center gap-1 bg-[color:var(--card)] px-2.5">
          <span className="font-display text-[17px] leading-none font-bold tracking-tight text-[color:var(--foreground)]">
            {t("preferences.theme.preview.screeningRoom")}
          </span>
          <span className="font-mono text-[7px] text-[color:var(--muted-foreground)]">
            {t("preferences.theme.preview.meta")}
          </span>
          <span className="mt-1 flex gap-1">
            <i className="block h-1 w-8 rounded-[1px] bg-[color:var(--primary)]" />
            <i className="block h-1 w-4 rounded-[1px] bg-[color:var(--accent)]" />
          </span>
        </span>
      </span>

      <span className="min-w-0">
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-[13px] font-semibold text-foreground">{theme.label}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[8px] font-semibold tracking-[0.07em] text-[color:var(--faint)] uppercase">
            {isCurrent ? (
              <>
                <Check aria-hidden className="size-2.5 text-primary" />
                <span className="text-primary">{t("preferences.theme.current")}</span>
              </>
            ) : theme.secret ? (
              <span>{t("preferences.theme.secret")}</span>
            ) : isDefault ? (
              <span>{t("preferences.theme.default")}</span>
            ) : null}
          </span>
        </span>
        <span className="mt-1 block text-[11px] leading-[1.45] text-muted-foreground">
          {t(THEME_DESCRIPTION_KEYS[theme.id])}
        </span>
        <span className="mt-2 flex gap-1.5" aria-hidden>
          {(theme.preview?.swatches ?? []).map((color) => (
            <i
              key={color}
              className="block size-3 rounded-full border border-[color:var(--line-strong)]"
              style={{ background: color }}
            />
          ))}
        </span>
      </span>
    </button>
  );
};
