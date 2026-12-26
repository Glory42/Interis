import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { fieldInput } from "@/components/ui/FormField";
import { WATCH_GOAL_MAX_TARGET, type WatchGoal } from "@/features/profile/goal-api";
import { useClearWatchGoal, useSetWatchGoal } from "@/features/profile/hooks/useWatchGoal";
import { formatNumber } from "@/lib/format-locale";

type WatchGoalEditorProps = {
  year: number;
  goal: WatchGoal["goal"];
  onDone: () => void;
};

// A whole number from 1 to the cap, or undefined when the field is invalid.
const parseTarget = (raw: string): number | undefined => {
  const value = Number(raw.trim());
  return Number.isInteger(value) && value >= 1 && value <= WATCH_GOAL_MAX_TARGET ? value : undefined;
};

// Inline form for the owner: a Film target, a TV target or both.
export const WatchGoalEditor = ({ year, goal, onDone }: WatchGoalEditorProps) => {
  const { t } = useTranslation();
  const [films, setFilms] = useState(goal?.targetFilms ? String(goal.targetFilms) : "");
  const [series, setSeries] = useState(goal?.targetSeries ? String(goal.targetSeries) : "");
  const save = useSetWatchGoal();
  const clear = useClearWatchGoal();

  // Blank means "no target"; a goal needs at least one.
  const targetFilms = films.trim() === "" ? null : parseTarget(films);
  const targetSeries = series.trim() === "" ? null : parseTarget(series);
  const isValid = targetFilms !== undefined && targetSeries !== undefined && (targetFilms !== null || targetSeries !== null);
  const failed = save.isError || clear.isError;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!isValid || targetFilms === undefined || targetSeries === undefined) return;
    save.mutate({ year, input: { targetFilms, targetSeries } }, { onSuccess: onDone });
  };

  return (
    <form
      aria-label={t("stats.goal.editor.aria", { year: formatNumber(year, { useGrouping: false }) })}
      onSubmit={submit}
      className="animate-fade-up"
    >
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="kicker mb-1 block text-muted-foreground">{t("stats.goal.filmsLabel")}</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={WATCH_GOAL_MAX_TARGET}
            value={films}
            onChange={(event) => setFilms(event.target.value)}
            placeholder="—"
            className={fieldInput}
          />
        </label>
        <label className="block">
          <span className="kicker mb-1 block text-muted-foreground">{t("stats.goal.tvLabel")}</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={WATCH_GOAL_MAX_TARGET}
            value={series}
            onChange={(event) => setSeries(event.target.value)}
            placeholder="—"
            className={fieldInput}
          />
        </label>
      </div>
      <p className="mono-meta mt-1 text-[10px] text-muted-foreground">
        {t("stats.goal.editor.hint", {
          year: formatNumber(year, { useGrouping: false }),
          max: formatNumber(WATCH_GOAL_MAX_TARGET),
        })}
      </p>
      {failed ? (
        <p role="alert" className="body-s mt-2 text-[color:var(--danger)]">
          {t("stats.goal.editor.saveError")}
        </p>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm" loading={save.isPending} disabled={!isValid || clear.isPending}>
          {t("stats.goal.editor.save")}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onDone}>
          {t("stats.goal.editor.cancel")}
        </Button>
        {goal ? (
          <Button
            type="button"
            variant="danger"
            size="sm"
            className="ml-auto"
            loading={clear.isPending}
            disabled={save.isPending}
            onClick={() => clear.mutate(year, { onSuccess: onDone })}
          >
            {t("stats.goal.editor.remove")}
          </Button>
        ) : null}
      </div>
    </form>
  );
};
