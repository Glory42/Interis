import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Ellipsis, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TopPickCategoryKey, TopPickSlot } from "./models";
import { getPosterUrl } from "@/features/media/tmdb-images";

type TopPickSlotsProps = {
  category: TopPickCategoryKey;
  slots: Array<TopPickSlot | null>;
  isBusy: boolean;
  onPick: (category: TopPickCategoryKey, slotIndex: number) => void;
  onMove: (category: TopPickCategoryKey, slotIndex: number, step: -1 | 1) => void;
  onRemove: (category: TopPickCategoryKey, slotIndex: number) => void;
};

const menuItem =
  "block w-full px-4 py-2 text-left text-xs text-muted-foreground hover:bg-foreground/5 hover:text-foreground disabled:opacity-40 disabled:hover:bg-transparent";

export const TopPickSlots = ({
  category,
  slots,
  isBusy,
  onPick,
  onMove,
  onRemove,
}: TopPickSlotsProps) => {
  const { t } = useTranslation();
  const noun = category === "movie"
    ? t("settings.profile.topPicks.nounMovie")
    : t("settings.profile.topPicks.nounSeries");
  return (
    <div className="grid grid-cols-4 gap-2.5">
      {slots.map((slot, index) => {
        const number = String(index + 1).padStart(2, "0");
        return slot ? (
          <FilledSlot
            key={`${category}-${slot.mediaSourceId}`}
            slot={slot}
            index={index}
            label={t("settings.profile.topPicks.slotActions", { title: slot.title, noun, number })}
            isBusy={isBusy}
            onReplace={() => onPick(category, index)}
            onMove={(step) => onMove(category, index, step)}
            onRemove={() => onRemove(category, index)}
          />
        ) : (
          <button
            key={`${category}-empty-${index}`}
            type="button"
            disabled={isBusy}
            onClick={() => onPick(category, index)}
            aria-label={t("settings.profile.topPicks.addSlot", { noun, number })}
            className="grid aspect-[2/3] w-full place-items-center rounded-[3px] border border-dashed border-[color:var(--line-strong)] text-muted-foreground transition-colors hover:border-[color:var(--primary)] hover:text-foreground disabled:opacity-40"
          >
            <Plus aria-hidden className="size-4" />
          </button>
        );
      })}
    </div>
  );
};

type FilledSlotProps = {
  slot: TopPickSlot;
  index: number;
  label: string;
  isBusy: boolean;
  onReplace: () => void;
  onMove: (step: -1 | 1) => void;
  onRemove: () => void;
};

const FilledSlot = ({
  slot,
  index,
  label,
  isBusy,
  onReplace,
  onMove,
  onRemove,
}: FilledSlotProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const run = (action: () => void) => () => {
    setIsOpen(false);
    action();
  };

  return (
    <div
      className="group relative"
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setIsOpen(false)}
      onKeyDown={(event) => event.key === "Escape" && setIsOpen(false)}
    >
      <div className="aspect-[2/3] overflow-hidden rounded-[3px] border border-[color:var(--line)] bg-foreground/10 shadow-[0_12px_24px_-18px_color-mix(in_srgb,var(--background)_90%,transparent)]">
        {slot.posterPath ? (
          <img src={getPosterUrl(slot.posterPath)} alt="" className="size-full object-cover" />
        ) : null}
      </div>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        disabled={isBusy}
        onClick={() => setIsOpen((open) => !open)}
        className="absolute right-1.5 bottom-1.5 grid size-6 place-items-center rounded-[2px] border border-[color:var(--line-strong)] bg-background/85 text-foreground opacity-60 backdrop-blur-sm transition-opacity focus-visible:opacity-100 disabled:opacity-30 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
      >
        <Ellipsis aria-hidden className="size-3.5" />
      </button>
      {isOpen ? (
        <div role="menu" className={cn("surface-card absolute top-full right-0 z-40 mt-1 min-w-40 overflow-hidden")}>
          <button type="button" role="menuitem" className={menuItem} onClick={run(onReplace)}>
            {t("settings.profile.topPicks.replace")}
          </button>
          <button
            type="button"
            role="menuitem"
            className={menuItem}
            disabled={index === 0}
            onClick={run(() => onMove(-1))}
          >
            {t("settings.profile.topPicks.moveLeft")}
          </button>
          <button
            type="button"
            role="menuitem"
            className={menuItem}
            disabled={index === 3}
            onClick={run(() => onMove(1))}
          >
            {t("settings.profile.topPicks.moveRight")}
          </button>
          <button
            type="button"
            role="menuitem"
            className={cn(menuItem, "text-[color:var(--danger)]")}
            onClick={run(onRemove)}
          >
            {t("settings.profile.topPicks.remove")}
          </button>
        </div>
      ) : null}
    </div>
  );
};
