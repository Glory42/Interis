import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ModalHeader } from "@/components/ui/ModalHeader";
import { ModalShell } from "@/components/ui/ModalShell";
import { Textarea } from "@/components/ui/textarea";
import { SpoilerSwitch } from "@/features/media/log-editor/SpoilerSwitch";
import { useUpdateReview } from "@/features/reviews/hooks/useReviews";
import { localizedApiErrorMessage } from "@/lib/api-error-message";
import { runDialogSubmit } from "@/lib/fire-and-forget";
import { formatNumber } from "@/lib/format-locale";
import { TickLoader } from "@/components/ui/tick-loader";
import { REVIEW_MAX_LENGTH } from "@/types/api";

type ReviewEditDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  reviewId: string;
  initialContent: string;
  containsSpoilers: boolean;
  onSaved?: () => void;
};

export const ReviewEditDialog = ({ isOpen, ...rest }: ReviewEditDialogProps) => {
  // Keying by reviewId remounts the dialog fresh each time it opens (or
  // when it opens for a different review), so draft state naturally
  // resets without an effect syncing it from props.
  return isOpen ? <ReviewEditDialogContent key={rest.reviewId} {...rest} /> : null;
};

type ReviewEditDialogContentProps = Omit<ReviewEditDialogProps, "isOpen">;

const ReviewEditDialogContent = ({
  onClose,
  reviewId,
  initialContent,
  containsSpoilers,
  onSaved,
}: ReviewEditDialogContentProps) => {
  const { t } = useTranslation();
  const [draftContent, setDraftContent] = useState(initialContent);
  const [draftSpoilers, setDraftSpoilers] = useState(containsSpoilers);
  const updateReviewMutation = useUpdateReview(reviewId);

  const canSave =
    draftContent.trim().length > 0 &&
    draftContent.trim().length <= REVIEW_MAX_LENGTH &&
    (draftContent !== initialContent || draftSpoilers !== containsSpoilers) &&
    !updateReviewMutation.isPending;

  const handleSave = () =>
    runDialogSubmit(async () => {
      if (!canSave) {
        return;
      }

      await updateReviewMutation.mutateAsync({
        content: draftContent.trim(),
        containsSpoilers: draftSpoilers,
      });
      onSaved?.();
      onClose();
    });

  return (
    <ModalShell
      onClose={onClose}
      containerClassName="max-w-2xl"
      ariaCloseLabel={t("reviews.editDialog.closeAria")}
    >
      <section className="theme-modal-panel relative w-full overflow-hidden border border-border/80 bg-card/95 p-0 animate-fade-up">
        <ModalHeader
          title={t("reviews.editDialog.title")}
          onClose={onClose}
          closeAriaLabel={t("reviews.editDialog.closeAria")}
          align="start"
        />

        <div className="space-y-3 px-4 py-4">
            <Textarea
              aria-label={t("reviews.editDialog.reviewAria")}
              value={draftContent}
              onChange={(event) => {
                if (event.target.value.length <= REVIEW_MAX_LENGTH) {
                  setDraftContent(event.target.value);
                }
              }}
              className="min-h-32 border-border/75 bg-background/45 font-mono text-sm"
            />

            <div className="flex items-center justify-between gap-2">
              <SpoilerSwitch checked={draftSpoilers} onChange={setDraftSpoilers} />
              <span className="font-mono text-[10px] text-muted-foreground">
                {formatNumber(draftContent.length)}/{formatNumber(REVIEW_MAX_LENGTH)}
              </span>
            </div>

            <div className="flex items-center justify-end gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-border/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground"
                >
                  {t("reviews.editDialog.cancel")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void handleSave();
                  }}
                  disabled={!canSave}
                  className="rounded-full border border-primary/45 bg-primary/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updateReviewMutation.isPending ? (
                    <span className="inline-flex items-center gap-1">
                      <TickLoader /> {t("reviews.editDialog.saving")}
                    </span>
                  ) : (
                    t("reviews.editDialog.save")
                  )}
                </button>
              </div>
            </div>

            {updateReviewMutation.isError ? (
              <p className="font-mono text-[11px] text-destructive">
                {localizedApiErrorMessage(updateReviewMutation.error) ??
                  t("reviews.editDialog.error")}
              </p>
            ) : null}
        </div>
      </section>
    </ModalShell>
  );
};
