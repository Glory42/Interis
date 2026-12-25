import { Heart, MessageSquare, PenSquare } from "lucide-react";
import { useTranslation } from "react-i18next";
import { TickLoader } from "@/components/ui/tick-loader";
import { formatNumber } from "@/lib/format-locale";

type PostActivityDialogActionsProps = {
  likeCount: number;
  commentCount: number;
  isLikePending: boolean;
  viewerHasLiked: boolean;
  isOwnPost: boolean;
  isEditing: boolean;
  onToggleLike: () => void;
  onToggleEditing: () => void;
};

export const PostActivityDialogActions = ({
  likeCount,
  commentCount,
  isLikePending,
  viewerHasLiked,
  isOwnPost,
  isEditing,
  onToggleLike,
  onToggleEditing,
}: PostActivityDialogActionsProps) => {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-5 border-b border-border/60 pb-4">
      <button
        type="button"
        onClick={onToggleLike}
        className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
        disabled={isLikePending}
        aria-label={viewerHasLiked ? t("feed.postDialog.unlikeAria") : t("feed.postDialog.likeAria")}
        aria-pressed={viewerHasLiked}
      >
        {isLikePending ? (
          <TickLoader />
        ) : (
          <Heart
            className={`h-3.5 w-3.5 ${viewerHasLiked ? "fill-current text-primary" : ""}`}
          />
        )}
        {formatNumber(likeCount)}
      </button>

      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
        <MessageSquare className="h-3.5 w-3.5" />
        {formatNumber(commentCount)}
      </span>

      {isOwnPost ? (
        <button
          type="button"
          onClick={onToggleEditing}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <PenSquare className="h-3.5 w-3.5" />
          {isEditing ? t("feed.postDialog.cancelUpper") : t("feed.postDialog.editUpper")}
        </button>
      ) : null}
    </div>
  );
};
