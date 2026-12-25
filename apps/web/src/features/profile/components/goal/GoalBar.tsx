import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/format-locale";
import type { WatchGoalProgress } from "@/features/profile/goal-api";
import { paceLabel, showsPaceMarker } from "./goal-model";

type GoalBarProps = {
  label: string;
  watched: number;
  target: number;
  pace: WatchGoalProgress["pace"];
  tone: "film" | "series";
};

// One target's count and a thin bar in the media's tone; the hairline marks where a steady pace would be today.
export const GoalBar = ({ label, watched, target, pace, tone }: GoalBarProps) => {
  const { t } = useTranslation();
  const percent = Math.min(100, (watched / target) * 100);
  const percentLabel = formatNumber(Math.floor((watched / target) * 100) / 100, {
    style: "percent",
    maximumFractionDigits: 0,
  });
  const isDone = pace?.status === "reached";
  const toneText = tone === "film" ? "text-[color:var(--film)]" : "text-[color:var(--series)]";
  return (
    <div className="min-w-0">
      <p className={cn("kicker", toneText)}>{label}</p>
      <div className="mt-1.5 flex items-baseline justify-between gap-3">
        <p className="display-2 leading-none text-foreground">
          {formatNumber(watched)}
          <span className="text-muted-foreground">{` / ${formatNumber(target)}`}</span>
        </p>
        <span className="mono-meta shrink-0 text-[11px] text-muted-foreground">{percentLabel}</span>
      </div>
      <div
        role="progressbar"
        aria-label={t("stats.goal.progressAria", {
          label,
          watched: formatNumber(watched),
          target: formatNumber(target),
        })}
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={Math.min(watched, target)}
        className="relative mt-3 h-1.5 rounded-[1px] bg-foreground/12"
      >
        <span
          className={cn(
            "absolute inset-y-0 left-0 rounded-[1px]",
            tone === "film" ? "bg-[color:var(--film)]" : "bg-[color:var(--series)]",
          )}
          style={{ width: `${percent}%` }}
        />
        {showsPaceMarker(pace) ? (
          <span
            aria-hidden
            className="absolute -inset-y-0.5 w-px bg-foreground"
            style={{ left: `${Math.min(100, (pace.expected / target) * 100)}%` }}
          />
        ) : null}
      </div>
      {pace ? (
        <p className={cn("mono-meta mt-1.5 text-[10px] uppercase", isDone ? toneText : "text-muted-foreground")}>
          {paceLabel(pace)}
        </p>
      ) : null}
    </div>
  );
};
