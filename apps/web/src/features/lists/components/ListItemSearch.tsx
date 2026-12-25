import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Film, Plus, Search, Tv } from "lucide-react";
import { useListFormSearchFilms, useListFormSearchSeries } from "@/features/lists/hooks/useLists";
import type { TmdbSearchFilm } from "@/types/api";
import type { TmdbSearchSeries } from "@/features/tv/api/types";
import { TickLoader } from "@/components/ui/tick-loader";

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";
const getPosterUrl = (path: string | null) =>
  path ? `${TMDB_IMAGE_BASE}/w92${path}` : "";

export type SearchResult = {
  tmdbId: number;
  title: string;
  posterPath: string | null;
  releaseYear: number | null;
  itemType: "movie" | "serial";
};

const normalizeSeries = (s: TmdbSearchSeries): SearchResult => ({
  tmdbId: s.id,
  title: s.name,
  posterPath: s.poster_path,
  releaseYear: s.first_air_date ? parseInt(s.first_air_date.slice(0, 4)) : null,
  itemType: "serial",
});

const normalizeFilm = (m: TmdbSearchFilm): SearchResult => ({
  tmdbId: m.id,
  title: m.title,
  posterPath: m.poster_path,
  releaseYear: m.release_date ? parseInt(m.release_date.slice(0, 4)) : null,
  itemType: "movie",
});

type ListItemSearchProps = {
  existingTmdbIds: Set<string>;
  onSelect: (result: SearchResult) => void;
};

export const ListItemSearch = ({ existingTmdbIds, onSelect }: ListItemSearchProps) => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(id);
  }, [searchQuery]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const moviesQuery = useListFormSearchFilms(debouncedQuery);
  const seriesQuery = useListFormSearchSeries(debouncedQuery);

  const isSearchPending =
    debouncedQuery.trim().length >= 2 &&
    (moviesQuery.isPending || seriesQuery.isPending);

  const searchResults: SearchResult[] = [
    ...(moviesQuery.data?.map(normalizeFilm) ?? []),
    ...(seriesQuery.data?.map(normalizeSeries) ?? []),
  ].slice(0, 10);

  const handleSelect = (result: SearchResult) => {
    setShowDropdown(false);
    setSearchQuery("");
    onSelect(result);
  };

  return (
    <div className="relative mb-3.5">
      <label
        htmlFor="list-title-search"
        className="mb-1.5 block font-mono text-[9px] font-semibold tracking-[0.15em] text-[color:var(--faint)] uppercase"
      >
        {t("lists.search.label")}
      </label>
      <div className="relative" ref={searchRef}>
        <div className="relative">
          <Search
            aria-hidden
            className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-[color:var(--faint)]"
          />
          <input
            id="list-title-search"
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            placeholder={t("lists.search.placeholder")}
            className="w-full rounded-[2px] border border-[color:var(--line)] bg-card/15 py-2.5 pr-3 pl-9 font-mono text-xs text-foreground transition-colors placeholder:text-[color:var(--faint)] hover:border-[color:var(--line-strong)] focus:border-primary/60 focus:bg-card/25 focus:outline-none"
          />
          {isSearchPending ? (
            <TickLoader className="absolute top-1/2 right-3 -translate-y-1/2" />
          ) : null}
        </div>

        {showDropdown && debouncedQuery.trim().length >= 2 && !isSearchPending ? (
          <div className="surface-card absolute top-[calc(100%+5px)] right-0 left-0 z-50 overflow-hidden rounded-[3px] shadow-[0_22px_46px_-18px_color-mix(in_srgb,var(--background)_90%,transparent)]">
            {searchResults.length === 0 ? (
              <p className="px-3.5 py-3 font-mono text-[10.5px] text-muted-foreground">
                {t("lists.search.empty")}
              </p>
            ) : (
              <ul>
                {searchResults.map((result) => {
                  const key = `${result.itemType}:${result.tmdbId}`;
                  const alreadyAdded = existingTmdbIds.has(key);
                  const isFilm = result.itemType === "movie";
                  const TypeIcon = isFilm ? Film : Tv;
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        disabled={alreadyAdded}
                        onClick={() => handleSelect(result)}
                        className="flex w-full items-center gap-2.5 border-b border-[color:var(--line)] px-3 py-2 text-left transition-colors last:border-b-0 hover:bg-foreground/5 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <div className="h-[38px] w-[26px] shrink-0 overflow-hidden rounded-[2px] border border-[color:var(--line)] bg-muted/20">
                          {result.posterPath ? (
                            <img
                              src={getPosterUrl(result.posterPath)}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-sm font-bold text-foreground">
                            {result.title}
                          </p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[9px] text-[color:var(--faint)]">
                            {result.releaseYear ? (
                              <>
                                <span>{result.releaseYear}</span>
                                <span>·</span>
                              </>
                            ) : null}
                            <span
                              className={`inline-flex items-center gap-1 rounded-[2px] border border-[color:var(--line-strong)] px-1 py-0.5 text-[8px] font-semibold tracking-[0.12em] uppercase ${
                                isFilm ? "text-[color:var(--film)]" : "text-[color:var(--series)]"
                              }`}
                            >
                              <TypeIcon aria-hidden className="size-2.5" />
                              {isFilm ? t("lists.kind.film") : t("lists.kind.tv")}
                            </span>
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[9px] font-semibold tracking-[0.08em] text-primary uppercase">
                          {alreadyAdded ? (
                            <>
                              <Check aria-hidden className="size-3" />
                              {t("lists.search.added")}
                            </>
                          ) : (
                            <>
                              <Plus aria-hidden className="size-3" />
                              {t("lists.search.add")}
                            </>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
