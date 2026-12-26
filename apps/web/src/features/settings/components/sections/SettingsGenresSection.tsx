import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pencil, Tag } from "lucide-react";
import { translate } from "@/features/locale/i18n";
import { useProfileSettingsDraft } from "@/features/settings/components/profile/ProfileSettingsDraftContext";
import {
  FAVORITE_GENRE_OPTIONS,
  MAX_FAVORITE_GENRES,
} from "@/features/settings/model/settings.constants";
import type { FavoriteGenre } from "@/types/api";
import { cn } from "@/lib/utils";
import { favoriteGenreLabel } from "@/lib/favorite-genre-label";
import { formatNumber } from "@/lib/format-locale";

export const SettingsGenresSection = () => {
  const { t } = useTranslation();
  const { selectedGenres, toggleGenre, isSaving } = useProfileSettingsDraft();
  const [isEditing, setIsEditing] = useState(false);

  const isFull = selectedGenres.length >= MAX_FAVORITE_GENRES;

  return (
    <section id="genres" aria-label={t("settings.profile.genres.aria")} className="min-w-0 scroll-mt-20">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.09em] text-foreground uppercase">
          <Tag aria-hidden className="size-3 text-primary opacity-80" />
          {t("settings.profile.genres.title")}
        </h3>
        <button
          type="button"
          aria-expanded={isEditing}
          aria-label={
            isEditing
              ? t("settings.profile.genres.doneEditingAria")
              : t("settings.profile.genres.editAria")
          }
          disabled={isSaving}
          onClick={() => setIsEditing((open) => !open)}
          className="inline-flex items-center gap-1 font-mono text-[8.5px] font-semibold tracking-[0.08em] text-primary uppercase transition-colors hover:text-foreground disabled:opacity-50"
        >
          <Pencil aria-hidden className="size-2.5" />
          {isEditing ? t("settings.profile.genres.done") : t("settings.profile.genres.edit")}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {selectedGenres.length === 0 ? (
          <span className="text-xs text-muted-foreground">{t("settings.profile.genres.empty")}</span>
        ) : (
          selectedGenres.map((genre) => (
            <span
              key={genre}
              className="inline-flex items-center rounded-[3px] border border-[color:var(--line)] bg-[color-mix(in_srgb,var(--surface)_36%,transparent)] px-2.5 py-1.5 text-xs leading-none text-foreground"
            >
              {favoriteGenreLabel(genre)}
            </span>
          ))
        )}
      </div>

      {isEditing ? (
        <div className="mt-3.5 border-t border-[color:var(--line)] pt-3.5">
          <p className="font-serif text-lg leading-[1.35] text-foreground italic">
            {toGenreSentence(selectedGenres)}
          </p>
          <p className="mt-1 font-mono text-[9px] tracking-[0.05em] text-muted-foreground uppercase">
            {t("settings.profile.genres.picked", {
              formatted: formatNumber(selectedGenres.length),
              max: formatNumber(MAX_FAVORITE_GENRES),
            })}
          </p>
          <div className="mt-3.5 flex flex-wrap gap-2">
            {FAVORITE_GENRE_OPTIONS.map((genre) => {
              const isSelected = selectedGenres.includes(genre);
              return (
                <button
                  key={genre}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={isSaving || (!isSelected && isFull)}
                  onClick={() => toggleGenre(genre)}
                  className={cn(
                    "rounded-[3px] border px-2.5 py-1.5 text-xs transition-colors disabled:opacity-35",
                    isSelected
                      ? "border-[color:var(--primary)] bg-primary/10 text-foreground"
                      : "border-[color:var(--line)] bg-[color-mix(in_srgb,var(--surface)_32%,transparent)] text-muted-foreground hover:text-foreground",
                  )}
                >
                  {favoriteGenreLabel(genre)}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
};

const REMAINING_KEYS = [
  null,
  "settings.profile.genres.sentence.remainingOne",
  "settings.profile.genres.sentence.remainingTwo",
  "settings.profile.genres.sentence.remainingThree",
  "settings.profile.genres.sentence.remainingFour",
] as const;

// "I mostly watch Science Fiction, Drama and Thriller + one more."
const toGenreSentence = (genres: FavoriteGenre[]) => {
  if (genres.length === 0) {
    return translate("settings.profile.genres.sentence.empty");
  }
  const labels = genres.map(favoriteGenreLabel);
  const listed =
    labels.length === 1
      ? labels[0]
      : translate("settings.profile.genres.sentence.and", {
          before: labels.slice(0, -1).join(", "),
          last: labels[labels.length - 1],
        });
  const remaining = MAX_FAVORITE_GENRES - genres.length;
  const remainingKey = REMAINING_KEYS[remaining];
  return translate("settings.profile.genres.sentence.mostly", {
    genres: listed,
    remaining: remainingKey ? translate(remainingKey) : "",
  });
};
