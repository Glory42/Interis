import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { WatchGoal } from "@/features/profile/goal-api";
import { useWatchGoal } from "@/features/profile/hooks/useWatchGoal";
import type { TranslationKey } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";
import { GoalBar } from "./GoalBar";
import { WatchGoalEditor } from "./WatchGoalEditor";
import { filmCountLabel, goalStateOf, tvCountLabel, type GoalState } from "./goal-model";

type WatchGoalCardProps = {
  username: string;
  isOwner: boolean;
  now?: Date;
};

const STATE_KEYS: Partial<Record<GoalState, TranslationKey>> = {
  reached: "stats.goal.state.reached",
  missed: "stats.goal.state.missed",
  behind: "stats.goal.state.behind",
  upcoming: "stats.goal.state.upcoming",
};

// Each target gets its own count and bar; a lone target spans the whole row.
const GoalProgress = ({ data }: { data: WatchGoal & { goal: NonNullable<WatchGoal["goal"]> } }) => {
  const { t } = useTranslation();
  const { targetFilms, targetSeries } = data.goal;
  return (
    <div className={cn("grid gap-x-10 gap-y-6", targetFilms !== null && targetSeries !== null && "sm:grid-cols-2")}>
      {targetFilms !== null ? (
        <GoalBar
          label={t("stats.goal.filmsLabel")}
          watched={data.films.watched}
          target={targetFilms}
          pace={data.films.pace}
          tone="film"
        />
      ) : null}
      {targetSeries !== null ? (
        <GoalBar
          label={t("stats.goal.tvLabel")}
          watched={data.series.watched}
          target={targetSeries}
          pace={data.series.pace}
          tone="series"
        />
      ) : null}
    </div>
  );
};

// The Stats page's yearly goal: progress, pace, past years and the owner's inline editor.
export const WatchGoalCard = ({ username, isOwner, now }: WatchGoalCardProps) => {
  const { t } = useTranslation();
  const currentYear = (now ?? new Date()).getFullYear();
  const [year, setYear] = useState(currentYear);
  const [isEditing, setIsEditing] = useState(false);
  const goalQuery = useWatchGoal(username, year);
  const data = goalQuery.data;

  if (!data) return null;
  if (!data.goal && !isOwner && data.years.length === 0) return null;

  const years = [...new Set([currentYear, ...data.years.map((row) => row.year)])].sort((a, b) => b - a);
  const state = goalStateOf(data);
  const stateKey = data.goal && !isEditing ? STATE_KEYS[state] : undefined;
  const stateLabel = stateKey ? t(stateKey) : undefined;
  const yearText = formatNumber(year, { useGrouping: false });

  return (
    <section aria-label={t("stats.goal.sectionAria")} data-goal-state={state}>
      <div className="mb-4 flex min-h-4 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {years.length > 1 ? (
            <select
              aria-label={t("stats.goal.goalYearAria")}
              value={year}
              onChange={(event) => {
                setYear(Number(event.target.value));
                setIsEditing(false);
              }}
              className="kicker cursor-pointer bg-transparent text-muted-foreground hover:text-foreground"
            >
              {years.map((option) => (
                <option key={option} value={option}>
                  {t("stats.goal.yearGoal", { year: formatNumber(option, { useGrouping: false }) })}
                </option>
              ))}
            </select>
          ) : (
            <p className="kicker text-muted-foreground">{t("stats.goal.yearGoal", { year: yearText })}</p>
          )}
          {stateLabel ? (
            <>
              <span aria-hidden className="kicker text-muted-foreground">·</span>
              <p className={cn("kicker", state === "reached" ? "text-primary" : "text-muted-foreground")}>{stateLabel}</p>
            </>
          ) : null}
        </div>
        {isOwner && data.goal && !isEditing ? (
          <Button variant="link" size="sm" onClick={() => setIsEditing(true)}>
            {t("stats.goal.edit")}
          </Button>
        ) : null}
      </div>

      {isEditing ? (
        <WatchGoalEditor key={year} year={year} goal={data.goal} onDone={() => setIsEditing(false)} />
      ) : data.goal ? (
        <GoalProgress data={{ ...data, goal: data.goal }} />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="body-s text-muted-foreground">
            {isOwner
              ? t("stats.goal.ownerNoGoal", {
                  films: filmCountLabel(data.films.watched),
                  series: tvCountLabel(data.series.watched),
                  year: yearText,
                })
              : t("stats.goal.visitorNoGoal", { year: yearText })}
          </p>
          {isOwner ? (
            <Button size="sm" onClick={() => setIsEditing(true)}>
              {t("stats.goal.set")}
            </Button>
          ) : null}
        </div>
      )}
    </section>
  );
};
