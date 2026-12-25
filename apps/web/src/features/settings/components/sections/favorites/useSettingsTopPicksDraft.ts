import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { getFilmByTmdbId } from "@/features/films/api";
import { useUserTopPicks } from "@/features/profile/hooks/useProfile";
import { getSeriesByTmdbId, type TmdbSearchSeries } from "@/features/tv/api";
import type { TmdbSearchFilm } from "@/types/api";
import { localizedApiErrorMessage } from "@/lib/api-error-message";
import {
  asTopPickSlot,
  resolveCategorySlots,
  toFixedLengthSlots,
  type PickerTarget,
  type TopPickCategoryKey,
  type TopPickSlot,
} from "./models";

const slotFingerprint = (slot: TopPickSlot | null) =>
  slot
    ? `${slot.mediaType}|${slot.mediaSource}|${slot.mediaSourceId}|${slot.title}|${slot.posterPath ?? ""}|${slot.releaseYear ?? ""}`
    : "empty";

const slotsEqual = (
  left: Array<TopPickSlot | null>,
  right: Array<TopPickSlot | null>,
) =>
  left.length === right.length &&
  left.every((slot, index) => slotFingerprint(slot) === slotFingerprint(right[index] ?? null));

type SlotDraftOverrides = {
  movie: Array<TopPickSlot | null>;
  serial: Array<TopPickSlot | null>;
};

// Top 4 is edited as a draft; the page's single Save changes button commits it.
export const useSettingsTopPicksDraft = (username: string, onEdit: () => void) => {
  const { t } = useTranslation();
  const topPicksQuery = useUserTopPicks(username);

  const categories = topPicksQuery.data?.categories ?? [];
  const movieCategory = categories.find((category) => category.key === "movie");
  const serialCategory = categories.find((category) => category.key === "serial");

  const queryMovieSlots = useMemo(
    () => resolveCategorySlots(movieCategory, "movie"),
    [movieCategory],
  );
  const querySerialSlots = useMemo(
    () => resolveCategorySlots(serialCategory, "tv"),
    [serialCategory],
  );

  const [savedOverride, setSavedOverride] = useState<SlotDraftOverrides | null>(null);
  const [draftMovieSlots, setDraftMovieSlots] = useState<
    Array<TopPickSlot | null> | null
  >(null);
  const [draftSerialSlots, setDraftSerialSlots] = useState<
    Array<TopPickSlot | null> | null
  >(null);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSelectingMovie, setIsSelectingMovie] = useState(false);
  const [isSelectingSeries, setIsSelectingSeries] = useState(false);
  const [pickError, setPickError] = useState<string | null>(null);

  const savedMovieSlots = savedOverride?.movie ?? queryMovieSlots;
  const savedSerialSlots = savedOverride?.serial ?? querySerialSlots;
  const movieSlots = draftMovieSlots ?? savedMovieSlots;
  const serialSlots = draftSerialSlots ?? savedSerialSlots;

  const selectedMovieCount = useMemo(
    () => movieSlots.filter(asTopPickSlot).length,
    [movieSlots],
  );
  const selectedSerialCount = useMemo(
    () => serialSlots.filter(asTopPickSlot).length,
    [serialSlots],
  );

  const isBusy = isSelectingMovie || isSelectingSeries;
  const isDirty =
    !slotsEqual(movieSlots, savedMovieSlots) ||
    !slotsEqual(serialSlots, savedSerialSlots);

  const closePicker = () => {
    setPickerTarget(null);
    setSearchQuery("");
  };

  const openPickerForSlot = (category: TopPickCategoryKey, slotIndex: number) => {
    if (isBusy) return;
    setPickError(null);
    setPickerTarget({ category, slotIndex });
    setSearchQuery("");
  };

  const updateDraft = (
    category: TopPickCategoryKey,
    next: Array<TopPickSlot | null>,
  ) => {
    const fixed = toFixedLengthSlots(next);
    if (category === "movie") {
      setDraftMovieSlots(fixed);
    } else {
      setDraftSerialSlots(fixed);
    }
    setPickError(null);
    onEdit();
  };

  const handleSelectMovie = async (movie: TmdbSearchFilm) => {
    if (!pickerTarget || pickerTarget.category !== "movie") return;

    setIsSelectingMovie(true);
    setPickError(null);

    try {
      const resolvedMovie = await getFilmByTmdbId(movie.id);
      const next = [...movieSlots];
      next[pickerTarget.slotIndex] = {
        slot: pickerTarget.slotIndex + 1,
        mediaType: "movie",
        mediaSource: "tmdb",
        mediaSourceId: String(resolvedMovie.tmdbId),
        tmdbId: resolvedMovie.tmdbId,
        title: resolvedMovie.title,
        posterPath: resolvedMovie.posterPath,
        releaseYear: resolvedMovie.releaseYear,
      };
      closePicker();
      updateDraft("movie", next);
    } catch (error) {
      setPickError(
        localizedApiErrorMessage(error) ??
          t("settings.profile.topPicks.selectFavoriteError"),
      );
    } finally {
      setIsSelectingMovie(false);
    }
  };

  const handleSelectSeries = async (series: TmdbSearchSeries) => {
    if (!pickerTarget || pickerTarget.category !== "serial") return;

    setIsSelectingSeries(true);
    setPickError(null);

    try {
      const resolvedSeries = await getSeriesByTmdbId(series.id);
      const next = [...serialSlots];
      next[pickerTarget.slotIndex] = {
        slot: pickerTarget.slotIndex + 1,
        mediaType: "tv",
        mediaSource: "tmdb",
        mediaSourceId: String(resolvedSeries.tmdbId),
        tmdbId: resolvedSeries.tmdbId,
        title: resolvedSeries.title,
        posterPath: resolvedSeries.posterPath,
        releaseYear: resolvedSeries.firstAirYear,
      };
      closePicker();
      updateDraft("serial", next);
    } catch (error) {
      setPickError(
        localizedApiErrorMessage(error) ??
          t("settings.profile.topPicks.selectSeriesError"),
      );
    } finally {
      setIsSelectingSeries(false);
    }
  };

  const moveSlot = (category: TopPickCategoryKey, slotIndex: number, step: -1 | 1) => {
    const target = slotIndex + step;
    if (target < 0 || target > 3) return;
    const base = category === "movie" ? movieSlots : serialSlots;
    const next = [...base];
    [next[slotIndex], next[target]] = [next[target] ?? null, next[slotIndex] ?? null];
    updateDraft(category, next);
  };

  const handleClearSlot = (category: TopPickCategoryKey, slotIndex: number) => {
    const base = category === "movie" ? movieSlots : serialSlots;
    const next = [...base];
    next[slotIndex] = null;
    updateDraft(category, next);
  };

  const commitSaved = (
    movieSaved: Array<TopPickSlot | null>,
    serialSaved: Array<TopPickSlot | null>,
  ) => {
    setSavedOverride({
      movie: toFixedLengthSlots(movieSaved),
      serial: toFixedLengthSlots(serialSaved),
    });
    setDraftMovieSlots(null);
    setDraftSerialSlots(null);
    setPickError(null);
  };

  return {
    topPicksQuery,
    pickerTarget,
    searchQuery,
    movieSlots,
    serialSlots,
    selectedMovieCount,
    selectedSerialCount,
    isSelectingMovie,
    isSelectingSeries,
    isBusy,
    isDirty,
    pickError,
    setSearchQuery,
    openPickerForSlot,
    closePicker,
    handleSelectMovie,
    handleSelectSeries,
    handleClearSlot,
    moveSlot,
    commitSaved,
  };
};
