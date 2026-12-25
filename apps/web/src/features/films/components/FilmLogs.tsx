import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { RocketDisplay } from "@/components/film/rating/RocketDisplay";
import { formatRatingLabel } from "@/lib/rating";
import { useFilmLogs } from "@/features/films/hooks/useFilms";
import { formatDateValue } from "@/lib/format-locale";
import { formatDateOnlyLabel } from "@/lib/time";
import { LineRowsSkeleton, LoadingRegion } from "@/components/ui/PageSkeletons";

type FilmLogsProps = {
  tmdbId: number;
};

const formatCreatedDate = (value: string): string => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return formatDateValue(parsed);
};

// watchedDate is a date-only value ("YYYY-MM-DD") with no timezone, unlike
// createdAt above which is a full instant - formatDateOnlyLabel parses it as
// local midnight so it doesn't shift a day for viewers west of UTC. Empty
// options match formatCreatedDate's bare date output.
const formatWatchedDate = (value: string, unknownDate: string): string =>
  value ? formatDateOnlyLabel(value, {}) : unknownDate;

export const FilmLogs = ({ tmdbId }: FilmLogsProps) => {
  const { t } = useTranslation();
  const logsQuery = useFilmLogs(tmdbId, tmdbId > 0);
  const unknownDate = t("films.logs.unknownDate");

  return (
    <div className="surface">
      <div className="flex flex-col gap-1.5 p-4">
        <h3 className="text-lg font-semibold tracking-tight">{t("films.logs.heading")}</h3>
      </div>

      <div className="p-4 pt-0 space-y-3">
        {logsQuery.isPending ? (
          <LoadingRegion label={t("films.logs.loading")}>
            <LineRowsSkeleton count={3} />
          </LoadingRegion>
        ) : null}

        {logsQuery.isError ? (
          <p className="text-sm text-destructive">{t("films.logs.error")}</p>
        ) : null}

        {!logsQuery.isPending && !logsQuery.isError && (logsQuery.data?.length ?? 0) === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("films.logs.empty")}
          </p>
        ) : null}

        <div className="space-y-3">
          {logsQuery.data?.map((log) => (
            <div
              key={log.diaryEntryId}
              className="space-y-2  border border-border/70 bg-secondary/20 p-3 sm:p-3.5"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-2">
                  <img
                    src={
                      log.avatarUrl ||
                      `https://placehold.co/80x80/1b2140/cfd7ff?text=${encodeURIComponent(t("media.placeholders.avatar").replace(/ /g, "+"))}`
                    }
                    alt={t("media.avatarAlt", { username: log.username })}
                    className="h-8 w-8  border border-border object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">@{log.username}</p>
                    <p className="text-xs text-muted-foreground">
                      {t("media.watchedOn", {
                        date: formatWatchedDate(log.watchedDate, unknownDate),
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {log.rating !== null ? (
                    <span className="inline-flex items-center gap-1  border border-border/65 bg-secondary/40 px-2 py-1 text-xs text-foreground">
                      <RocketDisplay
                        rating={log.rating}
                        size="sm"
                      />
                      <span>{formatRatingLabel(log.rating)}</span>
                    </span>
                  ) : null}
                  {log.rewatch ? <Badge variant="primary">{t("films.logs.rewatch")}</Badge> : null}
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                {t("films.logs.loggedOn", { date: formatCreatedDate(log.createdAt) })}
              </p>

              {log.reviewContent ? (
                <div className="space-y-1  bg-background/40 p-2">
                  {log.reviewContainsSpoilers ? (
                    <Badge variant="default">{t("media.spoilers")}</Badge>
                  ) : null}
                  <p className="text-sm text-foreground">{log.reviewContent}</p>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
