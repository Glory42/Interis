import { useTranslation } from "react-i18next";
import { Textarea } from "@/components/ui/textarea";
import { TickLoader } from "@/components/ui/tick-loader";
import { localizedApiErrorMessage } from "@/lib/api-error-message";
import { formatNumber } from "@/lib/format-locale";

type PostActivityDialogCommentComposerProps = {
  commentDraft: string;
  canSubmitComment: boolean;
  isSubmittingComment: boolean;
  submitError: unknown;
  onCommentDraftChange: (nextValue: string) => void;
  onSubmitComment: () => void;
};

export const PostActivityDialogCommentComposer = ({
  commentDraft,
  canSubmitComment,
  isSubmittingComment,
  submitError,
  onCommentDraftChange,
  onSubmitComment,
}: PostActivityDialogCommentComposerProps) => {
  const { t } = useTranslation();
  const errorMessage = submitError
    ? (localizedApiErrorMessage(submitError) ?? t("feed.postDialog.commentSubmitError"))
    : null;

  return (
    <div className="space-y-2 border-t border-border/60 pt-4">
      <Textarea
        value={commentDraft}
        onChange={(event) => {
          if (event.target.value.length <= 1000) {
            onCommentDraftChange(event.target.value);
          }
        }}
        placeholder={t("feed.postDialog.commentPlaceholder")}
        className="min-h-18 border-border/75 bg-background/45 font-mono text-sm"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] text-muted-foreground">
          {formatNumber(commentDraft.length)}/{formatNumber(1000)}
        </span>
        <button
          type="button"
          onClick={onSubmitComment}
          disabled={!canSubmitComment}
          className="rounded-full border border-primary/45 bg-primary/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-primary transition-colors hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmittingComment ? (
            <span className="inline-flex items-center gap-1">
              <TickLoader /> {t("feed.postDialog.posting")}
            </span>
          ) : (
            t("feed.postDialog.comment")
          )}
        </button>
      </div>

      {errorMessage ? (
        <p className="font-mono text-[11px] text-destructive">{errorMessage}</p>
      ) : null}
    </div>
  );
};
