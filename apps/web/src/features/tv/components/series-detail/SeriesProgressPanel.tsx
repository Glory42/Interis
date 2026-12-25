import { useTranslation } from "react-i18next";
import { SERIES_MODULE_STYLES } from "@/features/media/styles";
import { toReelCounterLabel } from "@/features/tv/components/series-detail/utils";
import type { TranslationKey } from "@/features/locale/i18n";
import type {
  SeriesDetailViewerTracking,
  SeriesWatchStatus,
  UpdateSeriesInteractionInput,
} from "@/features/tv/api";

type UserSetStatus = NonNullable<UpdateSeriesInteractionInput["watchStatus"]>;

const STATUS_LABEL_KEYS: Record<SeriesWatchStatus, TranslationKey> = {
  watching: "tvDetail.watchStatus.watching",
  paused: "tvDetail.watchStatus.paused",
  dropped: "tvDetail.watchStatus.dropped",
  completed: "tvDetail.watchStatus.completed",
};

const STATUS_ACTION_KEYS: Record<
  SeriesWatchStatus,
  Array<{ labelKey: TranslationKey; status: UserSetStatus }>
> = {
  watching: [
    { labelKey: "tvDetail.watchStatusActions.pause", status: "paused" },
    { labelKey: "tvDetail.watchStatusActions.drop", status: "dropped" },
  ],
  paused: [
    { labelKey: "tvDetail.watchStatusActions.resume", status: "watching" },
    { labelKey: "tvDetail.watchStatusActions.drop", status: "dropped" },
  ],
  dropped: [{ labelKey: "tvDetail.watchStatusActions.resume", status: "watching" }],
  completed: [],
};

type SeriesProgressPanelProps = {
  tracking: SeriesDetailViewerTracking;
  numberOfEpisodes: number | null;
  watchStatus: SeriesWatchStatus | null;
  isStatusSaving: boolean;
  onWatchStatusChange: (status: UserSetStatus) => void;
};

export const SeriesProgressPanel = ({
  tracking,
  numberOfEpisodes,
  watchStatus,
  isStatusSaving,
  onWatchStatusChange,
}: SeriesProgressPanelProps) => {
  const { t } = useTranslation();
  const actions = watchStatus ? STATUS_ACTION_KEYS[watchStatus] : [];
  const reelCounter = toReelCounterLabel(tracking.watchedEpisodesCount, numberOfEpisodes, tracking.currentEpisode);

  return (
    <div className="space-y-3 rounded-[3px] border border-[color:var(--line)] p-3">
      <p className="kicker text-muted-foreground">{t("tvDetail.yourProgress")}</p>

      <div className="mono-meta space-y-1.5 text-muted-foreground">
        {watchStatus ? (
          <div className="flex justify-between">
            <span>{t("tvDetail.statusLabel")}</span>
            <span className="font-bold text-foreground">
              {t(STATUS_LABEL_KEYS[watchStatus])}
            </span>
          </div>
        ) : null}

        {reelCounter ? (
          <p className="uppercase" style={{ color: SERIES_MODULE_STYLES.accent }}>
            {reelCounter}
          </p>
        ) : null}
      </div>

      {actions.length > 0 ? (
        <div className="flex gap-2">
          {actions.map((action) => (
            <button
              key={action.status}
              type="button"
              disabled={isStatusSaving}
              onClick={() => onWatchStatusChange(action.status)}
              className="mono-meta flex-1 rounded-[3px] border border-[color:var(--line)] px-2 py-1 uppercase text-foreground transition-opacity hover:opacity-80 disabled:opacity-50"
            >
              {t(action.labelKey)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};
