import { useTranslation } from "react-i18next";
import { Textarea } from "@/components/ui/textarea";
import { TickLoader } from "@/components/ui/tick-loader";
import { formatNumber } from "@/lib/format-locale";

type PostActivityDialogContentEditorProps = {
  isEditing: boolean;
  content: string;
  currentEditDraft: string;
  canSaveEdit: boolean;
  isSaving: boolean;
  onEditDraftChange: (nextDraft: string) => void;
  onEnableEditing: () => void;
  onCancelEditing: () => void;
  onSaveEditing: () => void;
};

export const PostActivityDialogContentEditor = ({
  isEditing,
  content,
  currentEditDraft,
  canSaveEdit,
  isSaving,
  onEditDraftChange,
  onEnableEditing,
  onCancelEditing,
  onSaveEditing,
}: PostActivityDialogContentEditorProps) => {
  const { t } = useTranslation();

  if (isEditing) {
    return (
      <div className="space-y-2">
        <Textarea
          value={currentEditDraft}
          onChange={(event) => {
            if (event.target.value.length <= 250) {
              onEditDraftChange(event.target.value);
            }
          }}
          className="min-h-22 border-border/75 bg-background/45 font-mono text-sm"
        />
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] text-muted-foreground">
            {formatNumber(currentEditDraft.length)}/{formatNumber(250)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancelEditing}
              className="rounded-full border border-border/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
            >
              {t("feed.postDialog.cancel")}
            </button>
            <button
              type="button"
              onClick={onSaveEditing}
              disabled={!canSaveEdit}
              className="rounded-full border border-primary/45 bg-primary/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-primary transition-colors hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <span className="inline-flex items-center gap-1">
                  <TickLoader /> {t("feed.postDialog.saving")}
                </span>
              ) : (
                t("feed.postDialog.save")
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onEnableEditing}
      className="user-text w-full text-left whitespace-pre-wrap font-mono text-sm leading-relaxed text-foreground/85 transition-colors hover:text-foreground"
    >
      {content}
    </button>
  );
};
