import { Link } from "@tanstack/react-router";
import { getRelativeTime } from "@/features/feed/components/feed-row.utils";
import { useLocale } from "@/features/locale/useLocale";

type FeedCardHeaderProps = {
  username: string;
  displayName: string;
  createdAt: string;
};

// Shared "name · time" byline used by every feed card tier (timeline,
// review, post) so switching between them reads as one consistent feed.
export const FeedCardHeader = ({ username, displayName, createdAt }: FeedCardHeaderProps) => {
  const locale = useLocale();

  return (
    <div className="flex flex-wrap items-baseline gap-1.5">
      <Link
        to="/profile/$username"
        params={{ username }}
        className="user-text min-w-0 font-bold text-foreground hover:underline"
        style={{ fontFamily: "var(--theme-display-font)" }}
        viewTransition
      >
        {displayName}
      </Link>
      <span className="text-sm text-muted-foreground">· {getRelativeTime(createdAt, locale)}</span>
    </div>
  );
};
