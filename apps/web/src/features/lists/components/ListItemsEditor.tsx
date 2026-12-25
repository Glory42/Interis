import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown, ChevronUp, Film, GripVertical, Tv, X } from "lucide-react";
import { TickLoader } from "@/components/ui/tick-loader";
import { ListEntryNoteField } from "@/features/lists/components/ListEntryNoteField";
import { formatNumber } from "@/lib/format-locale";
import { cn } from "@/lib/utils";

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";
const getPosterUrl = (path: string | null) =>
  path ? `${TMDB_IMAGE_BASE}/w92${path}` : "";

export type ListEditorItem = {
  id: string;
  itemType: string;
  title: string | null;
  posterPath: string | null;
  releaseYear: number | null;
  description: string;
};

type ListItemsEditorProps = {
  mode: "create" | "edit";
  items: ListEditorItem[];
  showRanked: boolean;
  onReorder: (from: number, to: number) => void | Promise<void>;
  onRemove: (identifier: string) => void;
  // Any removal in flight disables every item's remove button (prevents
  // concurrent removes); removingItemId identifies which one to spin.
  isAnyRemovePending: boolean;
  removingItemId: string | null;
  isReorderPending: boolean;
  onDescriptionChange: (itemId: string, description: string) => void;
  onDescriptionBlur?: (itemId: string) => void;
};

const safeId = (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, "-");

export const ListItemsEditor = ({
  mode,
  items,
  showRanked,
  onReorder,
  onRemove,
  isAnyRemovePending,
  removingItemId,
  isReorderPending,
  onDescriptionChange,
  onDescriptionBlur,
}: ListItemsEditorProps) => {
  const { t } = useTranslation();
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleMoveItem = async (fromIndex: number, direction: -1 | 1) => {
    await onReorder(fromIndex, fromIndex + direction);
  };

  const handleDragStart = (idx: number) => {
    setDragIndex(idx);
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    setDragOverIndex(idx);
  };

  const handleDrop = async (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== toIndex) {
      await onReorder(dragIndex, toIndex);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  if (items.length === 0) {
    return (
      <div className="border-t border-b border-[color:var(--line)] py-8 text-center">
        <Film aria-hidden className="mx-auto mb-2 size-5 text-[color:var(--faint)]" />
        <p className="text-[13px] text-muted-foreground">
          {t("lists.itemsEditor.empty")}
        </p>
      </div>
    );
  }

  return (
    <ul className="m-0 list-none border-t border-[color:var(--line)] p-0">
      {items.map((item, idx) => {
        const itemId = item.id;
        const itemTitle = item.title;
        const fallbackTitle = itemTitle ?? t("lists.itemsEditor.fallbackTitle");
        const isFilm = item.itemType === "movie";
        const TypeIcon = isFilm ? Film : Tv;
        const isThisItemRemoving =
          mode === "edit" && isAnyRemovePending && removingItemId === itemId;
        const isDragging = dragIndex === idx;
        const isDragOver = dragOverIndex === idx && dragIndex !== idx;

        return (
          <li
            key={itemId}
            draggable
            onDragStart={() => handleDragStart(idx)}
            onDragOver={(e) => handleDragOver(e, idx)}
            onDrop={(e) => { void handleDrop(e, idx); }}
            onDragEnd={handleDragEnd}
            className={cn(
              "grid items-start gap-x-2.5 border-b border-[color:var(--line)] py-3.5 transition-opacity sm:gap-x-3 sm:py-[15px]",
              showRanked
                ? "grid-cols-[14px_22px_44px_minmax(0,1fr)] sm:grid-cols-[16px_30px_48px_minmax(0,1fr)]"
                : "grid-cols-[14px_44px_minmax(0,1fr)] sm:grid-cols-[16px_48px_minmax(0,1fr)]",
            )}
            style={{
              opacity: isDragging ? 0.4 : 1,
              borderTop: isDragOver ? "2px solid var(--primary)" : undefined,
              cursor: "grab",
            }}
          >
            <GripVertical
              aria-hidden
              className="mt-1 size-3.5 shrink-0 text-muted-foreground/55"
            />

            {showRanked ? (
              <span
                aria-label={t("lists.itemsEditor.rankAria", { rank: formatNumber(idx + 1) })}
                className="pt-0.5 text-center font-display text-[19px] leading-none font-semibold text-primary italic tabular-nums sm:text-[21px]"
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
            ) : null}

            <div className="aspect-2/3 w-11 overflow-hidden rounded-[2px] border border-[color:var(--line)] bg-muted/20 sm:w-12">
              {item.posterPath ? (
                <img
                  src={getPosterUrl(item.posterPath)}
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                  draggable={false}
                />
              ) : null}
            </div>

            <div className="min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="user-text font-display text-[18px] leading-[1.15] font-bold text-foreground sm:text-[19px]">
                    {itemTitle ?? t("lists.itemsEditor.unknown")}
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[9px] tracking-[0.06em] text-[color:var(--faint)]">
                    {item.releaseYear ? (
                      <>
                        <span>{item.releaseYear}</span>
                        <span>·</span>
                      </>
                    ) : null}
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-[2px] border border-[color:var(--line-strong)] px-1 py-0.5 text-[8px] font-semibold tracking-[0.12em] uppercase",
                        isFilm ? "text-[color:var(--film)]" : "text-[color:var(--series)]",
                      )}
                    >
                      <TypeIcon aria-hidden className="size-2.5" />
                      {isFilm ? t("lists.kind.film") : t("lists.kind.tv")}
                    </span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0 || isReorderPending}
                    onClick={() => { void handleMoveItem(idx, -1); }}
                    aria-label={t("lists.itemsEditor.moveUpAria", { title: fallbackTitle })}
                    className="grid size-8 place-items-center rounded-full border border-[color:var(--line)] text-muted-foreground transition-colors hover:border-[color:var(--line-strong)] hover:bg-foreground/5 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30 sm:size-7"
                  >
                    <ChevronUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1 || isReorderPending}
                    onClick={() => { void handleMoveItem(idx, 1); }}
                    aria-label={t("lists.itemsEditor.moveDownAria", { title: fallbackTitle })}
                    className="grid size-8 place-items-center rounded-full border border-[color:var(--line)] text-muted-foreground transition-colors hover:border-[color:var(--line-strong)] hover:bg-foreground/5 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30 sm:size-7"
                  >
                    <ChevronDown className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isAnyRemovePending}
                    onClick={() => onRemove(itemId)}
                    aria-label={t("lists.itemsEditor.removeAria", { title: fallbackTitle })}
                    className="grid size-8 place-items-center rounded-full border border-[color:var(--line)] text-muted-foreground/70 transition-colors hover:border-destructive/55 hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-30 sm:size-7"
                  >
                    {isThisItemRemoving ? (
                      <TickLoader />
                    ) : (
                      <X className="size-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <ListEntryNoteField
                id={`list-item-description-${safeId(itemId)}`}
                value={item.description}
                title={itemTitle ?? t("lists.itemsEditor.fallbackThisTitle")}
                onChange={(value) => onDescriptionChange(itemId, value)}
                onBlur={onDescriptionBlur ? () => onDescriptionBlur(itemId) : undefined}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
};
