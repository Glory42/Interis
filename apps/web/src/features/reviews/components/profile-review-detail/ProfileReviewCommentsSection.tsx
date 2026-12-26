import { LineRowsSkeleton, LoadingRegion } from "@/components/ui/PageSkeletons";
import { useTranslation } from "react-i18next";
import { Flag, PenSquare, Send, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ReportContentDialog } from "@/components/reports/ReportContentDialog";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { formatNumber } from "@/lib/format-locale";
import type { ReviewComment, ReviewDetail } from "@/features/reviews/api";
import { useDeleteReviewComment, useUpdateReviewComment } from "@/features/reviews/hooks/useReviews";
import { formatRelativeTime } from "@/features/reviews/components/profile-review-detail/utils";
import { TickLoader } from "@/components/ui/tick-loader";

type ProfileReviewCommentsSectionProps = {
  detail: ReviewDetail;
  comments: ReviewComment[];
  commentsPending: boolean;
  commentsError: boolean;
  commentDraft: string;
  onCommentDraftChange: (nextValue: string) => void;
  addCommentPending: boolean;
  addCommentError: boolean;
  onSubmitComment: () => void;
};

export const ProfileReviewCommentsSection = ({
  detail,
  comments,
  commentsPending,
  commentsError,
  commentDraft,
  onCommentDraftChange,
  addCommentPending,
  addCommentError,
  onSubmitComment,
}: ProfileReviewCommentsSectionProps) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const updateCommentMutation = useUpdateReviewComment(detail.id, detail.mediaType);
  const deleteCommentMutation = useDeleteReviewComment(detail.id, detail.mediaType);

  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [reportingId, setReportingId] = useState<string | null>(null);

  const youLabel = t("reviews.detail.comments.you");

  const startEditing = (comment: ReviewComment) => {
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
    <section id="review-comments" className="surface-card scroll-mt-5 px-4 pb-4 pt-1 sm:px-[18px] sm:pb-[18px]">
      <div className="flex items-baseline justify-between gap-3 pt-4 pb-2">
        <h2 className="display-1 text-foreground">{t("reviews.detail.comments.heading")}</h2>
        <span className="mono-meta text-[9px] uppercase text-muted-foreground">
          {t("reviews.detail.comments.total", {
            formattedCount: formatNumber(detail.engagement.commentCount),
          })}
        </span>
      </div>

      <div>
        {commentsPending ? (
          <LoadingRegion label={t("reviews.detail.comments.loading")}>
            <LineRowsSkeleton count={2} />
          </LoadingRegion>
        ) : null}

        {commentsError ? (
          <p className="py-4 text-xs text-destructive">{t("reviews.detail.comments.loadError")}</p>
        ) : null}

        {!commentsPending && !commentsError && comments.length === 0 ? (
          <p className="border-t border-[color:var(--line)] py-5 text-[13px] text-muted-foreground">
            {t("reviews.detail.comments.empty")}
          </p>
        ) : null}

        {!commentsPending && !commentsError
          ? comments.map((comment) => {
              const commentAuthor = comment.authorDisplayUsername ?? comment.authorUsername;
              const isOwnComment = Boolean(user && user.id === comment.userId);
              const isEditing = editingCommentId === comment.id;

              return (
                <article key={comment.id} className="group flex items-start gap-3 border-t border-[color:var(--line)] py-3.5">
                  <UserAvatar
                    avatarUrl={comment.authorAvatarUrl}
                    username={comment.authorUsername}
                    initial={comment.authorUsername.slice(0, 1).toUpperCase()}
                    className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[color:var(--line)] bg-[color:color-mix(in_srgb,var(--surface)_50%,transparent)] text-[10px] font-semibold text-foreground"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                        <span className="text-xs font-semibold text-foreground">{commentAuthor}</span>
                        <span className="font-mono text-[9.5px] text-muted-foreground">{`@${comment.authorUsername}`}</span>
                        <span className="font-mono text-[9.5px] text-muted-foreground">
                          {`· ${formatRelativeTime(comment.createdAt)}`}
                        </span>
                      </div>

                      {isOwnComment && !isEditing ? (
                        <div className="flex shrink-0 items-center gap-2.5 text-muted-foreground">
                          <button
                            type="button"
                            onClick={() => startEditing(comment)}
                            aria-label={t("reviews.detail.comments.editAria")}
                            className="transition-colors hover:text-primary"
                          >
                            <PenSquare aria-hidden className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(comment.id)}
                            disabled={deleteCommentMutation.isPending}
                            aria-label={t("reviews.detail.comments.deleteAria")}
                            className="transition-colors hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 aria-hidden className="size-3.5" />
                          </button>
                        </div>
                      ) : user ? (
                        <button
                          type="button"
                          onClick={() => setReportingId(comment.id)}
                          aria-label={t("reviews.detail.comments.reportAria")}
                          className="shrink-0 text-muted-foreground opacity-70 transition-colors group-hover:opacity-100 hover:text-destructive"
                        >
                          <Flag aria-hidden className="size-3.5" />
                        </button>
                      ) : null}
                    </div>

                    {isEditing ? (
                      <div className="mt-2 space-y-2">
                        <Textarea
                          value={editDraft}
                          onChange={(event) => setEditDraft(event.target.value.slice(0, 2000))}
                          className="min-h-20 text-sm"
                          autoFocus
                        />
                        <div className="flex items-center justify-end gap-2">
                          <Button type="button" size="sm" variant="ghost" onClick={cancelEditing}>
                            <X aria-hidden className="size-3.5" />
                            {t("reviews.detail.comments.cancel")}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            disabled={updateCommentMutation.isPending || editDraft.trim().length === 0}
                            onClick={() => {
                              void saveEditing(comment.id);
                            }}
                          >
                            {updateCommentMutation.isPending ? <TickLoader /> : null}
                            {t("reviews.detail.comments.save")}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="user-text mt-1.5 whitespace-pre-wrap text-[13px] leading-[1.55] text-foreground/95">
                        {comment.content}
                      </p>
                    )}
                  </div>
                </article>
              );
            })
          : null}
      </div>

      <div className="mt-2 flex items-start gap-3 border-t border-[color:var(--line)] pt-4">
        <UserAvatar
          avatarUrl={null}
          username={user?.username ?? youLabel}
          initial={(user?.username ?? youLabel).slice(0, 1).toUpperCase()}
          className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[color:var(--line)] bg-[color:color-mix(in_srgb,var(--surface)_50%,transparent)] text-[10px] font-semibold text-foreground"
        />
        <div className="min-w-0 flex-1">
          <Textarea
            value={commentDraft}
            onChange={(event) => onCommentDraftChange(event.target.value.slice(0, 2000))}
            placeholder={t("reviews.detail.comments.placeholder")}
            className="min-h-16 text-sm"
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <p className="font-mono text-[9px] tracking-[0.04em] text-muted-foreground">
              {formatNumber(commentDraft.length)}/{formatNumber(2000)}
            </p>
            <Button
              type="button"
              size="sm"
              disabled={addCommentPending || commentDraft.trim().length === 0}
              onClick={() => {
                void onSubmitComment();
              }}
            >
              {addCommentPending ? <TickLoader /> : <Send aria-hidden className="size-3.5" />}
              {t("reviews.detail.comments.post")}
            </Button>
          </div>
          {addCommentError ? (
            <p className="mt-2 text-xs text-destructive">{t("reviews.detail.comments.postError")}</p>
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        isOpen={pendingDeleteId !== null}
        title={t("reviews.detail.comments.deleteDialog.title")}
        description={t("reviews.detail.comments.deleteDialog.description")}
        confirmLabel={t("reviews.detail.comments.deleteDialog.confirm")}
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
        targetType="comment"
        targetId={reportingId ?? ""}
      />
    </section>
  );
};
