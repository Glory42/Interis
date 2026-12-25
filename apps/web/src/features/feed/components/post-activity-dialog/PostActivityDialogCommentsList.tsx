import { Flag, PenSquare, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ReportContentDialog } from "@/components/reports/ReportContentDialog";
import { getRelativeTime } from "@/features/feed/components/feed-row.utils";
import type { PostComment } from "@/features/posts/api";
import { useDeletePostComment, useUpdatePostComment } from "@/features/posts/hooks/usePosts";
import { TickLoader } from "@/components/ui/tick-loader";

type PostActivityDialogCommentsListProps = {
  postId: string;
  comments: PostComment[];
  isPending: boolean;
  isError: boolean;
};

export const PostActivityDialogCommentsList = ({
  postId,
  comments,
  isPending,
  isError,
}: PostActivityDialogCommentsListProps) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const updateCommentMutation = useUpdatePostComment(postId);
  const deleteCommentMutation = useDeletePostComment(postId);

  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [reportingId, setReportingId] = useState<string | null>(null);

  const startEditing = (comment: PostComment) => {
    setEditingCommentId(comment.id);
    setEditDraft(comment.content);
  };

  const cancelEditing = () => {
    setEditingCommentId(null);
    setEditDraft("");
  };

  const saveEditing = async (commentId: string) => {
    const trimmedContent = editDraft.trim();
    if (trimmedContent.length === 0 || updateCommentMutation.isPending) {
      return;
    }

    await updateCommentMutation.mutateAsync({ commentId, content: trimmedContent });
    setEditingCommentId(null);
    setEditDraft("");
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId || deleteCommentMutation.isPending) {
      return;
    }

    await deleteCommentMutation.mutateAsync(pendingDeleteId);
    setPendingDeleteId(null);
  };

  return (
    <div className="space-y-3">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        {t("feed.postDialog.commentsHeading")}
      </p>

      {isPending ? (
        <p className="font-mono text-[11px] text-muted-foreground">{t("feed.postDialog.loadingComments")}</p>
      ) : null}

      {isError ? (
        <p className="font-mono text-[11px] text-destructive">{t("feed.postDialog.loadCommentsError")}</p>
      ) : null}

      {!isPending && !isError && comments.length === 0 ? (
        <p className="font-mono text-[11px] text-muted-foreground">{t("feed.postDialog.noComments")}</p>
      ) : null}

      {comments.map((comment) => {
        const isOwnComment = Boolean(user && user.id === comment.userId);
        const isEditing = editingCommentId === comment.id;

        return (
          <div key={comment.id} className="rounded-lg border border-border/70 bg-background/35 px-3 py-2">
            <div className="flex items-center gap-2">
              <p className="min-w-0 flex-1 font-mono text-[10px] text-muted-foreground">
                @{comment.authorUsername ?? t("feed.postDialog.unknownAuthor")} · {getRelativeTime(comment.createdAt)}
              </p>

              {isOwnComment && !isEditing ? (
                <div className="flex shrink-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => startEditing(comment)}
                    aria-label={t("feed.postDialog.editCommentAria")}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    <PenSquare className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(comment.id)}
                    disabled={deleteCommentMutation.isPending}
                    aria-label={t("feed.postDialog.deleteCommentAria")}
                    className="text-muted-foreground transition-colors hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : user ? (
                <button
                  type="button"
                  onClick={() => setReportingId(comment.id)}
                  aria-label={t("feed.postDialog.reportCommentAria")}
                  className="shrink-0 text-muted-foreground transition-colors hover:text-destructive"
                >
                  <Flag className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            {isEditing ? (
              <div className="mt-1.5 space-y-2">
                <textarea
                  value={editDraft}
                  onChange={(event) => setEditDraft(event.target.value.slice(0, 1000))}
                  autoFocus
                  className="min-h-16 w-full resize-y border border-border/70 bg-background/45 px-2 py-1.5 font-mono text-xs text-foreground"
                />
                <div className="flex items-center justify-end gap-2 font-mono text-[10px] uppercase tracking-[0.1em]">
                  <button
                    type="button"
                    onClick={cancelEditing}
                    className="inline-flex items-center gap-1 border border-border/70 px-2 py-1 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <X className="h-3 w-3" />
                    {t("feed.postDialog.cancel")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void saveEditing(comment.id);
                    }}
                    disabled={updateCommentMutation.isPending || editDraft.trim().length === 0}
                    className="inline-flex items-center gap-1 border border-primary/45 bg-primary/10 px-2 py-1 text-primary disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {updateCommentMutation.isPending ? (
                      <TickLoader />
                    ) : null}
                    {t("feed.postDialog.save")}
                  </button>
                </div>
              </div>
            ) : (
              <p className="user-text mt-1 whitespace-pre-wrap font-mono text-xs text-foreground/85">
                {comment.content}
              </p>
            )}
          </div>
        );
      })}

      <ConfirmDialog
        isOpen={pendingDeleteId !== null}
        title={t("feed.postDialog.deleteCommentTitle")}
        description={t("feed.postDialog.deleteCommentDescription")}
        confirmLabel={t("feed.postDialog.deleteCommentConfirm")}
        isDestructive
        isConfirming={deleteCommentMutation.isPending}
        onConfirm={() => {
          void confirmDelete();
        }}
        onClose={() => setPendingDeleteId(null)}
      />
      <ReportContentDialog
        isOpen={reportingId !== null}
        onClose={() => setReportingId(null)}
        targetType="post_comment"
        targetId={reportingId ?? ""}
      />
    </div>
  );
};
