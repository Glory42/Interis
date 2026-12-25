import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import type { MeFeedSummary } from "@/features/feed/types";
import { goalProgressParts } from "@/lib/goal-progress";
import { formatNumber } from "@/lib/format-locale";

type FeedGoalReachedProps = {
  userId: string;
  username: string;
  goal: NonNullable<MeFeedSummary["goal"]>;
};

const seenKey = (userId: string, year: number) => `interis:goal-reached:${userId}:${year}`;

// Storage errors just mean the note may show again.
const hasSeen = (key: string): boolean => {
  try {
    return window.localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
};

const markSeen = (key: string) => {
  try {
    window.localStorage.setItem(key, "1");
  } catch {
    // ignore
  }
};

// A one-off note on the feed load after this year's goal is reached; remembered per browser, no table.
export const FeedGoalReached = ({ userId, username, goal }: FeedGoalReachedProps) => {
  const { t } = useTranslation();
  const key = seenKey(userId, goal.year);
  const [isVisible, setIsVisible] = useState(() => goal.reached && !hasSeen(key));

  useEffect(() => {
    if (isVisible) markSeen(key);
  }, [isVisible, key]);

  if (!isVisible) return null;

  const progress = goalProgressParts(goal)
    .map((part) => {
      const watched = formatNumber(part.watched);
      const target = formatNumber(part.target);
      if (part.kind === "film") {
        return t(
          part.target === 1 ? "feed.goal.progress.filmOne" : "feed.goal.progress.filmMany",
          { watched, target },
        );
      }
      return t(part.target === 1 ? "feed.goal.progress.tvOne" : "feed.goal.progress.tvMany", {
        watched,
        target,
      });
    })
    .join(t("feed.goal.join"));

  return (
    <section
      role="status"
      aria-label={t("feed.goal.reachedAria", { year: goal.year })}
      className="animate-fade-up mb-4 flex items-start gap-3 rounded-[3px] border border-[color:var(--line)] p-3"
    >
      <div className="min-w-0 flex-1">
        <p className="kicker text-[color:var(--film)]">
          {t("feed.goal.reachedKicker", { year: goal.year })}
        </p>
        <p className="body-s mt-1 text-foreground">
          {t("feed.goal.loggedThisYear", { progress })}{" "}
          <Link to="/profile/$username/stats" params={{ username }} className="text-muted-foreground underline hover:text-foreground">
            {t("feed.goal.seeYear")}
          </Link>
        </p>
      </div>
      <button
        type="button"
        aria-label={t("feed.goal.dismiss")}
        onClick={() => setIsVisible(false)}
        className="shrink-0 text-muted-foreground hover:text-foreground"
      >
        <X aria-hidden className="size-4" />
      </button>
    </section>
  );
};
