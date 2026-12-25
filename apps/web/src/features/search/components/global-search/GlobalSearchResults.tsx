import { RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { TranslationKey } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";
import { MIN_QUERY_LENGTH } from "./constants";
import { viewerStatusKey } from "@/features/viewer-status/api";
import { SearchSecretCard } from "./SearchSecretCard";
import { SearchResultRow } from "./SearchResultRow";
import { getSearchSecret } from "./search-secrets";
import type { SearchResultEntry, SearchSection, SearchSectionOffset } from "./types";
import { useSearchViewerMarks } from "./useSearchViewerMarks";

type GlobalSearchResultsProps = {
  inputId: string;
  normalizedQuery: string;
  hasMinQueryLength: boolean;
  sectionOffsets: SearchSectionOffset[];
  suggestionsCount: number;
  isAnyLoading: boolean;
  effectiveHighlightedIndex: number;
  recentSearches: string[];
  onPickRecent: (query: string) => void;
  onClearRecent: () => void;
  onHoverIndex: (index: number) => void;
  onSelectEntry: (entry: SearchResultEntry) => void;
  onShowIntermission: () => void;
};

const SECTION_ERROR_KEYS: Record<SearchSection["target"], TranslationKey> = {
  movie: "search.results.sectionErrorMovie",
  serials: "search.results.sectionErrorSerials",
  users: "search.results.sectionErrorUsers",
};

const Divider = ({ label, action }: { label: string; action?: React.ReactNode }) => (
  <div className="mono-meta flex items-center gap-2 px-4 pt-2 pb-1 uppercase text-muted-foreground">
    <span>{label}</span>
    <span aria-hidden className="h-px flex-1 bg-[color:var(--line)]" />
    {action}
  </div>
);

const SkeletonRows = () => (
  <div aria-hidden className="space-y-2 px-4 py-2">
    {[60, 35, 48].map((width) => (
      <div key={width} className="h-3 animate-pulse rounded-[2px] bg-muted/30" style={{ width: `${width}%` }} />
    ))}
  </div>
);

export const GlobalSearchResults = ({
  inputId,
  normalizedQuery,
  hasMinQueryLength,
  sectionOffsets,
  suggestionsCount,
  isAnyLoading,
  effectiveHighlightedIndex,
  recentSearches,
  onPickRecent,
  onClearRecent,
  onHoverIndex,
  onSelectEntry,
  onShowIntermission,
}: GlobalSearchResultsProps) => {
  const { t } = useTranslation();
  const { statuses, followedIds } = useSearchViewerMarks(sectionOffsets);
  const secret = getSearchSecret(normalizedQuery);

  if (normalizedQuery.length === 0) {
    return recentSearches.length > 0 ? (
      <div>
        <Divider
          label={t("search.results.recent")}
          action={
            <button type="button" onClick={onClearRecent} className="hover:text-foreground">
              {t("search.results.clear")}
            </button>
          }
        />
        <ul>
          {recentSearches.map((query) => (
            <li key={query}>
              <button
                type="button"
                onClick={() => onPickRecent(query)}
                className="body-s flex w-full items-center gap-3 px-4 py-2 text-left text-foreground hover:bg-foreground/5"
              >
                <RotateCcw aria-hidden className="size-3.5 text-muted-foreground" />
                {query}
              </button>
            </li>
          ))}
        </ul>
      </div>
    ) : (
      <p className="body-s px-4 py-3 text-muted-foreground">{t("search.results.emptyPrompt")}</p>
    );
  }

  if (!hasMinQueryLength) {
    return (
      <p className="body-s px-4 py-3 text-muted-foreground">
        {t("search.results.minQuery", { minimum: formatNumber(MIN_QUERY_LENGTH) })}
      </p>
    );
  }

  const visibleSections = sectionOffsets.filter(({ section }) => section.items.length > 0 || section.isError);

  return (
    <div className="pb-1">
      {isAnyLoading && suggestionsCount === 0 ? (
        <>
          <Divider label={t("search.results.searching")} />
          <SkeletonRows />
        </>
      ) : null}

      {secret ? <SearchSecretCard secret={secret} onShowIntermission={onShowIntermission} /> : null}

      {visibleSections.map(({ section, startIndex }) => (
        <section key={section.target} role="group" aria-label={section.label}>
          <Divider label={section.label} action={<span>{formatNumber(section.items.length)}</span>} />
          {section.items.length > 0 ? (
            <ul role="listbox" aria-label={section.label}>
              {section.items.map((entry, index) => (
                <SearchResultRow
                  key={entry.id}
                  inputId={inputId}
                  entry={entry}
                  index={startIndex + index}
                  isHighlighted={effectiveHighlightedIndex === startIndex + index}
                  onHover={onHoverIndex}
                  onSelect={onSelectEntry}
                  status={
                    entry.kind === "users"
                      ? null
                      : statuses.get(viewerStatusKey({ mediaType: entry.kind === "movie" ? "movie" : "tv", tmdbId: entry.tmdbId }))
                  }
                  isFollowed={entry.kind === "users" && followedIds.has(entry.userId)}
                />
              ))}
            </ul>
          ) : (
            <p className="body-s px-4 py-2 text-[color:var(--danger)]">
              {t(SECTION_ERROR_KEYS[section.target])}
            </p>
          )}
        </section>
      ))}

      {!isAnyLoading && visibleSections.length === 0 && secret === null ? (
        <div className="px-4 py-3">
          <p className="display-4 text-foreground">
            {t("search.results.nothingTitle", { query: normalizedQuery })}
          </p>
          <p className="body-s mt-1 text-muted-foreground">{t("search.results.nothingHint")}</p>
        </div>
      ) : null}
    </div>
  );
};
