import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type FollowToggleButtonProps = {
  username: string;
  isFollowing: boolean;
  isPending: boolean;
  onToggle: () => void;
  // e.g. "Follow back" on your own followers list.
  followLabel?: string;
};

// "Follow", or "Following" that reads "Unfollow" on hover/focus.
export const FollowToggleButton = ({
  username,
  isFollowing,
  isPending,
  onToggle,
  followLabel,
}: FollowToggleButtonProps) => {
  const { t } = useTranslation();
  const label = followLabel ?? t("social.follow.follow");
  return (
    <Button
      type="button"
      size="sm"
      variant={isFollowing ? "outline" : "primary"}
      disabled={isPending}
      onClick={onToggle}
      aria-label={
        isFollowing
          ? t("social.follow.unfollowAria", { username })
          : t("social.follow.followAria", { label, username })
      }
      className={cn(
        "group/follow min-w-22 shrink-0",
        isFollowing &&
          "hover:border-destructive/55 hover:text-destructive focus-visible:border-destructive/55 focus-visible:text-destructive",
      )}
    >
      {isFollowing ? (
        <>
          <span className="group-hover/follow:hidden group-focus-visible/follow:hidden">
            {t("social.follow.following")}
          </span>
          <span className="hidden group-hover/follow:inline group-focus-visible/follow:inline">
            {t("social.follow.unfollow")}
          </span>
        </>
      ) : (
        label
      )}
    </Button>
  );
};
