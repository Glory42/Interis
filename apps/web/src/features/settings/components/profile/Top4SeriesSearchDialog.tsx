import { useTranslation } from "react-i18next";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ModalShell } from "@/components/ui/ModalShell";
import { useSeriesSearch } from "@/features/tv/hooks/useTv";
import type { TmdbSearchSeries } from "@/features/tv/api";
import { TickLoader } from "@/components/ui/tick-loader";
import { getPosterUrl } from "@/features/media/tmdb-images";
import { useDebouncedValue } from "@/lib/use-debounced-value";

type Top4SeriesSearchDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  query: string;
  onQueryChange: (value: string) => void;
  onSelectSeries: (series: TmdbSearchSeries) => void;
  isSelectingSeries: boolean;
};

const toFirstAirYear = (firstAirDate: string): number | null => {
  const trimmed = firstAirDate.trim();
  if (trimmed.length < 4) {
    return null;
  }

  const year = Number.parseInt(trimmed.slice(0, 4), 10);
  return Number.isNaN(year) ? null : year;
};

export const Top4SeriesSearchDialog = ({
  isOpen,
  onClose,
  query,
  onQueryChange,
  onSelectSeries,
  isSelectingSeries,
}: Top4SeriesSearchDialogProps) => {
  const { t } = useTranslation();
  const deferredQuery = useDebouncedValue(query);
  const searchQuery = useSeriesSearch(deferredQuery);
  const suggestions = (searchQuery.data ?? []).slice(0, 10);

  if (!isOpen) {
    return null;
  }

  return (
    <ModalShell
      onClose={onClose}
      containerClassName="max-w-2xl items-start px-4 pt-16 sm:pt-20"
      ariaCloseLabel={t("settings.profile.picker.closeSeriesAria")}
    >
        <section
          role="dialog"
          aria-modal="true"
          className="theme-modal-panel w-full overflow-hidden  border border-border/70 bg-card/95 shadow-2xl"
        >
          <div className="border-b border-border/60 p-3 sm:p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder={t("settings.profile.picker.seriesPlaceholder")}
                className="h-11  border-border/70 bg-background/45 pl-9 pr-11"
                autoComplete="off"
              />
              <button
                type="button"
                onClick={onClose}
                className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary/55 hover:text-foreground"
                aria-label={t("settings.profile.picker.closeButtonAria")}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-h-[min(62dvh,30rem)] overflow-y-auto p-2 sm:p-3">
            {query.trim().length < 2 ? (
              <p className="rounded-lg border border-dashed border-border/70 px-3 py-4 text-sm text-muted-foreground">
                {t("settings.profile.picker.minChars")}
              </p>
            ) : null}

            {query.trim().length >= 2 && searchQuery.isFetching ? (
              <p className="flex items-center gap-2 px-3 py-4 text-sm text-muted-foreground">
                <TickLoader /> {t("settings.profile.picker.findingSeries")}
              </p>
            ) : null}

            {query.trim().length >= 2 &&
            !searchQuery.isFetching &&
            suggestions.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border/70 px-3 py-4 text-sm text-muted-foreground">
                {t("settings.profile.picker.noMatches")}
              </p>
            ) : null}

            {!searchQuery.isFetching &&
            query.trim().length >= 2 &&
            suggestions.length > 0 ? (
              <ul className="space-y-1">
                {suggestions.map((series) => {
                  const firstAirYear = toFirstAirYear(series.first_air_date);

                  return (
                    <li key={series.id}>
                      <button
                        type="button"
                        className="grid w-full grid-cols-[42px_1fr] gap-2 rounded-lg border border-border/70 bg-background/30 px-2 py-2 text-left transition-colors hover:bg-secondary/45"
                        onClick={() => onSelectSeries(series)}
                        disabled={isSelectingSeries}
                      >
                        <img
                          src={getPosterUrl(series.poster_path)}
                          alt={t("settings.profile.picker.posterAlt", { title: series.name })}
                          className="h-14 w-10 rounded-md object-cover"
                          loading="lazy"
                        />
                        <span className="space-y-0.5">
                          <span className="line-clamp-1 block text-sm font-semibold text-foreground">
                            {series.name}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {firstAirYear ?? t("settings.profile.picker.unknownYear")}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </section>
    </ModalShell>
  );
};
