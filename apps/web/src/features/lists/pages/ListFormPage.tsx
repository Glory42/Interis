import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addListItem, type ListDetail } from "@/features/lists/api";
import {
  useAddListItem,
  useCreateList,
  useListDetail,
  useRemoveListItem,
  useReorderListItems,
  useUpdateList,
} from "@/features/lists/hooks/useLists";
import { ListMetadataFields } from "@/features/lists/components/ListMetadataFields";
import { ListItemSearch, type SearchResult } from "@/features/lists/components/ListItemSearch";
import { ListItemsEditor, type ListEditorItem } from "@/features/lists/components/ListItemsEditor";
import { useListNoteSaves } from "@/features/lists/hooks/useListNoteSaves";
import { formatNumber } from "@/lib/format-locale";
import { runDialogSubmit } from "@/lib/fire-and-forget";
import { TickLoader } from "@/components/ui/tick-loader";
import { SettingsSectionSkeleton } from "@/components/ui/PageSkeletons";

type PendingItem = SearchResult & { description: string };

type CreateProps = { mode: "create"; username: string };
type EditProps = { mode: "edit"; username: string; listId: string };
type ListFormPageProps = CreateProps | EditProps;

export const ListFormPage = (props: ListFormPageProps) => {
  const { t } = useTranslation();
  const { mode, username } = props;
  const listId = mode === "edit" ? props.listId : "";

  const detailQuery = useListDetail(listId, mode === "edit");
  const list = mode === "edit" ? (detailQuery.data ?? null) : null;

  if (mode === "edit" && detailQuery.isPending) {
    return <SettingsSectionSkeleton label={t("lists.page.loading")} />;
  }

  if (mode === "edit" && (detailQuery.isError || !list)) {
    return <div className="rounded-[3px] border border-[color:var(--line-strong)] px-4 py-3 text-sm text-destructive">{t("lists.page.loadError")}</div>;
  }

  if (list && list.viewerRole !== "owner" && list.viewerRole !== "collaborator") {
    return <div className="rounded-[3px] border border-[color:var(--line-strong)] px-4 py-3 text-sm text-muted-foreground">{t("lists.page.noAccess")}</div>;
  }

  return (
    <ListFormPageContent
      // Keying by the list id (or "create") remounts the form fresh each
      // time it loads a different list, so field state naturally
      // initializes from `list` without an effect syncing it in.
      key={mode === "edit" ? (list?.id ?? "loading") : "create"}
      mode={mode}
      username={username}
      listId={listId}
      list={list}
    />
  );
};

type ListFormPageContentProps = {
  mode: "create" | "edit";
  username: string;
  listId: string;
  list: ListDetail | null;
};

const ListFormPageContent = ({
  mode,
  username,
  listId,
  list,
}: ListFormPageContentProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [title, setTitle] = useState(() => list?.title ?? "");
  const [description, setDescription] = useState(() => list?.description ?? "");
  const [isPublic, setIsPublic] = useState(() => list?.isPublic ?? true);
  const [isRanked, setIsRanked] = useState(() => list?.isRanked ?? false);
  const [pendingItems, setPendingItems] = useState<PendingItem[]>([]);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries((list?.items ?? []).map((item) => [item.id, item.note ?? ""])),
  );

  const existingTmdbIds = new Set(
    mode === "edit"
      ? (list?.items ?? []).map((i) => `${i.itemType}:${i.tmdbId}`)
      : pendingItems.map((i) => `${i.itemType}:${i.tmdbId}`),
  );

  const createMutation = useCreateList(username);
  const updateMutation = useUpdateList(listId, username);
  const addItemMutation = useAddListItem(listId, username);
  const removeItemMutation = useRemoveListItem(listId, username);
  const reorderMutation = useReorderListItems(listId, username);
  const { pendingNoteSaves, saveNote } = useListNoteSaves(listId);
  // List Collaborators edit entries only; the list's settings stay the owner's.
  const isCollaborator = list?.viewerRole === "collaborator";

  const [isSaving, setIsSaving] = useState(false);

  const handleAddItem = async (result: SearchResult) => {
    const key = `${result.itemType}:${result.tmdbId}`;
    if (existingTmdbIds.has(key)) return;

    if (mode === "create") {
      setPendingItems((prev) => [...prev, { ...result, description: "" }]);
    } else {
      await addItemMutation.mutateAsync({
        tmdbId: result.tmdbId,
        itemType: result.itemType,
        title: result.title,
        posterPath: result.posterPath,
        releaseYear: result.releaseYear,
      });
    }
  };

  const handleRemoveItem = (identifier: string) => {
    if (mode === "create") {
      setPendingItems((prev) =>
        prev.filter((item) => `${item.itemType}:${item.tmdbId}` !== identifier),
      );
    } else {
      removeItemMutation.mutate(identifier);
    }
  };

  const reorderByIndices = async (from: number, to: number) => {
    if (from === to) return;
    if (mode === "create") {
      setPendingItems((prev) => {
        const next = [...prev];
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        return next;
      });
    } else {
      if (!list) return;
      const next = [...list.items];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      await reorderMutation.mutateAsync(
        next.map((item, idx) => ({ id: item.id, position: idx + 1 })),
      );
    }
  };

  const handleDescriptionChange = (itemId: string, value: string) => {
    if (mode === "create") {
      setPendingItems((prev) =>
        prev.map((item) =>
          `${item.itemType}:${item.tmdbId}` === itemId ? { ...item, description: value } : item,
        ),
      );
      return;
    }
    setNoteDrafts((prev) => ({ ...prev, [itemId]: value }));
  };

  const handleDescriptionBlur = (itemId: string) => {
    if (mode !== "edit" || !list) return;
    const item = list.items.find((entry) => entry.id === itemId);
    if (!item) return;
    const next = (noteDrafts[itemId] ?? item.note ?? "").trim() || null;
    const pending = pendingNoteSaves.current.get(itemId);
    if (pending ? pending.note !== next : next !== (item.note ?? null)) {
      void saveNote(itemId, next).catch(() => {});
    }
  };

  const handleSave = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    const metadataChanged =
      mode === "edit" &&
      list !== null &&
      (trimmedTitle !== list.title ||
        (description.trim() || null) !== (list.description ?? null) ||
        isPublic !== list.isPublic ||
        isRanked !== list.isRanked);
    setIsSaving(true);
    try {
      if (mode === "create") {
        const created = await createMutation.mutateAsync({
          title: trimmedTitle,
          description: description.trim() || undefined,
          isPublic,
          isRanked,
        });
        for (const item of pendingItems) {
          await addListItem(created.id, {
            tmdbId: item.tmdbId,
            itemType: item.itemType,
            note: item.description.trim() || undefined,
          });
        }
        void navigate({
          to: "/profile/$username/lists/$listId",
          params: { username, listId: created.id },
        });
      } else {
        const noteSaves = (list?.items ?? []).flatMap((item) => {
          const next = (noteDrafts[item.id] ?? item.note ?? "").trim() || null;
          const pending = pendingNoteSaves.current.get(item.id);
          if (pending) {
            return pending.note === next ? [pending.promise] : [saveNote(item.id, next)];
          }
          return next === (item.note ?? null) ? [] : [saveNote(item.id, next)];
        });
        const saves: Promise<unknown>[] = [...noteSaves];
        if (metadataChanged) {
          saves.push(updateMutation.mutateAsync({ title: trimmedTitle, description: description.trim() || null, isPublic, isRanked }));
        }
        await Promise.all(saves);
        void navigate({
          to: "/profile/$username/lists/$listId",
          params: { username, listId },
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const canSave = title.trim().length > 0 && !isSaving;
  const showRanked = isCollaborator ? (list?.isRanked ?? false) : isRanked;

  const editorItems: ListEditorItem[] =
    mode === "create"
      ? pendingItems.map((item) => ({
          id: `${item.itemType}:${item.tmdbId}`,
          itemType: item.itemType,
          title: item.title,
          posterPath: item.posterPath,
          releaseYear: item.releaseYear,
          description: item.description,
        }))
      : (list?.items ?? []).map((item) => ({
          id: item.id,
          itemType: item.itemType,
          title: item.title,
          posterPath: item.posterPath,
          releaseYear: item.releaseYear,
          description: noteDrafts[item.id] ?? item.note ?? "",
        }));
  const describedCount = editorItems.filter((item) => item.description.trim().length > 0).length;
  const editorTitleKey =
    mode === "create" ? "lists.page.newTitle" : isCollaborator ? "lists.page.editEntriesTitle" : "lists.page.editTitle";

  return (
    <div>
      <Link
        to="/profile/$username/lists"
        params={{ username }}
        className="mb-3 inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-3" />
        {t("lists.page.back")}
      </Link>

      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-5 gap-y-3.5 border-b border-[color:var(--line-strong)] pb-4">
        <h1 className="font-display text-[clamp(32px,4.6vw,42px)] leading-none font-bold tracking-[-0.015em]">
          {t(editorTitleKey)}
        </h1>
        {isCollaborator ? (
          <Button asChild variant="primary" size="md">
            <Link to="/profile/$username/lists/$listId" params={{ username, listId }}>
              {t("lists.page.done")}
            </Link>
          </Button>
        ) : (
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <Button asChild variant="outline" size="md" className="flex-1 sm:flex-none">
              <Link to="/profile/$username/lists" params={{ username }}>
                {t("lists.page.cancel")}
              </Link>
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              className="flex-1 sm:flex-none"
              disabled={!canSave}
              onClick={() => { void runDialogSubmit(handleSave); }}
            >
              {isSaving ? (
                <span className="inline-flex items-center gap-1.5">
                  <TickLoader /> {t("lists.page.saving")}
                </span>
              ) : mode === "create" ? (
                t("lists.page.create")
              ) : (
                t("lists.page.saveChanges")
              )}
            </Button>
          </div>
        )}
      </div>

      {isCollaborator ? null : (
        <ListMetadataFields
          title={title}
          onTitleChange={setTitle}
          description={description}
          onDescriptionChange={setDescription}
          isPublic={isPublic}
          onIsPublicChange={setIsPublic}
          isRanked={isRanked}
          onIsRankedChange={setIsRanked}
        />
      )}

      <section aria-label={t("lists.page.titlesAria")} className="border-t border-[color:var(--line-strong)] pt-[18px]">
        <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="font-mono text-[9px] font-semibold tracking-[0.16em] text-primary uppercase">
              {t("lists.page.stepTitles")}
            </p>
            <h2 className="mt-1 font-display text-[24px] leading-[1.1] font-bold">
              {t("lists.page.onThisList")}
            </h2>
          </div>
          <p className="font-mono text-[10px] tracking-[0.06em] text-[color:var(--faint)] uppercase">
            <b className="font-semibold text-muted-foreground">{formatNumber(editorItems.length)}</b>{" "}
            {editorItems.length === 1 ? t("lists.page.titleOne") : t("lists.page.titleMany")} ·{" "}
            <b className="font-semibold text-muted-foreground">{formatNumber(describedCount)}</b>{" "}
            {t("lists.page.withDescriptions")}
          </p>
        </div>

        <ListItemSearch
          existingTmdbIds={existingTmdbIds}
          onSelect={(result) => { void handleAddItem(result); }}
        />

        <ListItemsEditor
          mode={mode}
          items={editorItems}
          showRanked={showRanked}
          onReorder={reorderByIndices}
          onRemove={handleRemoveItem}
          isAnyRemovePending={removeItemMutation.isPending}
          removingItemId={removeItemMutation.variables ?? null}
          isReorderPending={reorderMutation.isPending}
          onDescriptionChange={handleDescriptionChange}
          onDescriptionBlur={mode === "edit" ? handleDescriptionBlur : undefined}
        />
      </section>
    </div>
  );
};
