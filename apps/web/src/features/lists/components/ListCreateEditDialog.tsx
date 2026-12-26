import { useState } from "react";
import { useTranslation } from "react-i18next";
import { formatNumber } from "@/lib/format-locale";
import { LIST_DESCRIPTION_MAX_LENGTH, LIST_TITLE_MAX_LENGTH } from "@/types/api";
import { ModalHeader } from "@/components/ui/ModalHeader";
import { ModalShell } from "@/components/ui/ModalShell";
import { useCreateList, useUpdateList } from "@/features/lists/hooks/useLists";
import type { ListSummary } from "@/features/lists/api";
import { runDialogSubmit } from "@/lib/fire-and-forget";
import { TickLoader } from "@/components/ui/tick-loader";

type CreateMode = {
  mode: "create";
  ownerUsername: string;
};

type EditMode = {
  mode: "edit";
  list: ListSummary;
  ownerUsername: string;
};

type ListCreateEditDialogProps = (CreateMode | EditMode) & {
  isOpen: boolean;
  onClose: () => void;
};

export const ListCreateEditDialog = (props: ListCreateEditDialogProps) => {
  if (!props.isOpen) {
    return null;
  }

  // Keying by the list id (or "create") remounts the dialog fresh each
  // time it opens, so form state naturally resets without an effect.
  const key = props.mode === "edit" ? props.list.id : "create";
  return <ListCreateEditDialogContent key={key} {...props} />;
};

const ListCreateEditDialogContent = (props: ListCreateEditDialogProps) => {
  const { t } = useTranslation();
  const { onClose } = props;

  const initialTitle = props.mode === "edit" ? props.list.title : "";
  const initialDesc =
    props.mode === "edit" ? (props.list.description ?? "") : "";
  const initialPublic = props.mode === "edit" ? props.list.isPublic : true;
  const initialRanked = props.mode === "edit" ? props.list.isRanked : false;

  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDesc);
  const [isPublic, setIsPublic] = useState(initialPublic);
  const [isRanked, setIsRanked] = useState(initialRanked);

  const createMutation = useCreateList(props.ownerUsername);
  const editListId = props.mode === "edit" ? props.list.id : "";
  const updateMutation = useUpdateList(editListId, props.ownerUsername);

  const isPending = createMutation.isPending || updateMutation.isPending;
  const canSubmit = title.trim().length > 0 && !isPending;

  // This dialog has no visible error UI for a failed create/update (unlike
  // ReportContentDialog) - that's a separate, pre-existing gap left as-is
  // here; createMutation/updateMutation.isError is still available for a
  // future error-UI addition. runDialogSubmit only guards the
  // fire-and-forget `void handleSubmit()` call site.
  const handleSubmit = () =>
    runDialogSubmit(async () => {
      if (!canSubmit) return;

      if (props.mode === "create") {
        await createMutation.mutateAsync({
          title: title.trim(),
          description: description.trim() || undefined,
          isPublic,
          isRanked,
        });
      } else {
        await updateMutation.mutateAsync({
          title: title.trim(),
          description: description.trim() || null,
          isPublic,
          isRanked,
        });
      }
      onClose();
    });

  const visibilityOptions = ["public", "private"] as const;
  const rankingOptions = ["ranked", "unranked"] as const;

  return (
    <ModalShell onClose={onClose} containerClassName="max-w-md">
      <section className="theme-modal-panel relative w-full overflow-hidden border border-border/80 bg-card/95 p-0 animate-fade-up">
        <ModalHeader
          title={props.mode === "create" ? t("lists.dialog.newTitle") : t("lists.dialog.editTitle")}
          onClose={onClose}
          closeAriaLabel={
            props.mode === "create" ? t("lists.dialog.closeNewAria") : t("lists.dialog.closeEditAria")
          }
        />

        <div className="space-y-4 px-4 py-4">
            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                {t("lists.form.titleLabel")}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value.slice(0, LIST_TITLE_MAX_LENGTH))}
                placeholder={t("lists.form.titlePlaceholder")}
                className="w-full border border-border/75 bg-background/45 px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary/40"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                {t("lists.form.descriptionLabel")}{" "}
                <span className="normal-case tracking-normal opacity-60">
                  {t("lists.form.optional")}
                </span>
              </label>
              <textarea
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value.slice(0, LIST_DESCRIPTION_MAX_LENGTH))
                }
                placeholder={t("lists.form.descriptionPlaceholder")}
                rows={3}
                className="w-full resize-none border border-border/75 bg-background/45 px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary/40"
              />
              <p className="mt-1 font-mono text-[10px] text-muted-foreground/60">
                {formatNumber(description.length)}/{formatNumber(LIST_DESCRIPTION_MAX_LENGTH)}
              </p>
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  {t("lists.form.visibilityLabel")}
                </p>
                <div className="flex gap-2">
                  {visibilityOptions.map((v) => {
                    const active = v === "public" ? isPublic : !isPublic;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setIsPublic(v === "public")}
                        className="flex-1 border px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors"
                        style={{
                          borderColor: active
                            ? "var(--primary)"
                            : "color-mix(in srgb, var(--border) 80%, transparent)",
                          color: active
                            ? "var(--primary)"
                            : "color-mix(in srgb, var(--foreground) 50%, transparent)",
                          background: active
                            ? "color-mix(in srgb, var(--primary) 8%, transparent)"
                            : "transparent",
                        }}
                      >
                        {v === "public" ? t("lists.form.public") : t("lists.form.private")}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex-1">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  {t("lists.form.rankingLabel")}
                </p>
                <div className="flex gap-2">
                  {rankingOptions.map((v) => {
                    const active = v === "ranked" ? isRanked : !isRanked;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setIsRanked(v === "ranked")}
                        className="flex-1 border px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors"
                        style={{
                          borderColor: active
                            ? "var(--primary)"
                            : "color-mix(in srgb, var(--border) 80%, transparent)",
                          color: active
                            ? "var(--primary)"
                            : "color-mix(in srgb, var(--foreground) 50%, transparent)",
                          background: active
                            ? "color-mix(in srgb, var(--primary) 8%, transparent)"
                            : "transparent",
                        }}
                      >
                        {v === "ranked" ? t("lists.form.ranked") : t("lists.form.unranked")}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-border/70 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground hover:text-foreground"
              >
                {t("lists.form.cancel")}
              </button>
              <button
                type="button"
                onClick={() => { void handleSubmit(); }}
                disabled={!canSubmit}
                className="rounded-full border border-primary/45 bg-primary/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPending ? (
                  <span className="inline-flex items-center gap-1.5">
                    <TickLoader /> {t("lists.dialog.saving")}
                  </span>
                ) : props.mode === "create" ? (
                  t("lists.form.create")
                ) : (
                  t("lists.form.save")
                )}
              </button>
            </div>
        </div>
      </section>
    </ModalShell>
  );
};
