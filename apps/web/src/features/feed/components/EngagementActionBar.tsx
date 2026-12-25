import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Flag, Heart, MessageSquare, PenSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { TickLoader } from "@/components/ui/tick-loader";
import { useLocale } from "@/features/locale/useLocale";
import { formatNumber } from "@/lib/format-locale";

type EngagementActionBarProps = {
  className?: string;
  children: ReactNode;
};

export const EngagementActionBar = ({ className, children }: EngagementActionBarProps) => (
  <div className={cn("flex items-center gap-6 text-xs text-muted-foreground", className)}>
    {children}
  </div>
);

type LikeButtonProps = {
  count: number;
  isLiked: boolean;
  isPending: boolean;
  disabled?: boolean;
  onToggle: () => void;
};

export const LikeButton = ({ count, isLiked, isPending, disabled, onToggle }: LikeButtonProps) => {
  const locale = useLocale();
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled || isPending}
      className={cn(
        "inline-flex items-center gap-1.5 transition-colors active:scale-[0.97]",
        isLiked ? "text-primary" : "hover:text-primary",
        disabled || isPending ? "cursor-not-allowed opacity-50" : "",
      )}
    >
      {isPending ? (
        <TickLoader />
      ) : (
        <Heart className={cn("h-4 w-4", isLiked ? "fill-current animate-like-pop" : "")} />
      )}
      {formatNumber(count, undefined, locale)}
    </button>
  );
};

type CommentButtonProps = {
  count: number;
  disabled?: boolean;
  onClick: () => void;
};

export const CommentButton = ({ count, disabled, onClick }: CommentButtonProps) => {
  const locale = useLocale();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1.5 transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
    >
      <MessageSquare className="h-4 w-4" />
      {formatNumber(count, undefined, locale)}
    </button>
  );
};

type EditButtonProps = {
  onClick: () => void;
};

export const EditButton = ({ onClick }: EditButtonProps) => {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
    >
      <PenSquare className="h-4 w-4" />
      {t("feed.actions.edit")}
    </button>
  );
};

type ReportButtonProps = {
  onClick: () => void;
};

export const ReportButton = ({ onClick }: ReportButtonProps) => {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onClick}
      className="ml-auto inline-flex items-center gap-1.5 transition-colors hover:text-destructive"
    >
      <Flag className="h-4 w-4" />
      {t("feed.actions.report")}
    </button>
  );
};
