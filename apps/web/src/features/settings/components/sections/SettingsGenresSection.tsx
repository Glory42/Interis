import { useState } from "react";
import { Pencil, Tag } from "lucide-react";
import { useProfileSettingsDraft } from "@/features/settings/components/profile/ProfileSettingsDraftContext";
import {
  FAVORITE_GENRE_OPTIONS,
  MAX_FAVORITE_GENRES,
} from "@/features/settings/model/settings.constants";
import type { FavoriteGenre } from "@/types/api";
import { cn } from "@/lib/utils";

export const SettingsGenresSection = () => {
  const { selectedGenres, toggleGenre, isSaving } = useProfileSettingsDraft();
  const [isEditing, setIsEditing] = useState(false);

  const isFull = selectedGenres.length >= MAX_FAVORITE_GENRES;

  return (
    <section id="genres" aria-label="Favorite genres" className="min-w-0 scroll-mt-20">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.09em] text-foreground uppercase">
          <Tag aria-hidden className="size-3 text-primary opacity-80" />
          Favorite Genres
        </h3>
        <button
          type="button"
          aria-expanded={isEditing}
          aria-label={isEditing ? "Done editing genres" : "Edit genres"}
          disabled={isSaving}
          onClick={() => setIsEditing((open) => !open)}
          className="inline-flex items-center gap-1 font-mono text-[8.5px] font-semibold tracking-[0.08em] text-primary uppercase transition-colors hover:text-foreground disabled:opacity-50"
        >
          <Pencil aria-hidden className="size-2.5" />
          {isEditing ? "Done" : "Edit"}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {selectedGenres.length === 0 ? (
          <span className="text-xs text-muted-foreground">No genres picked yet.</span>
        ) : (
          selectedGenres.map((genre) => (
            <span
              key={genre}
              className="inline-flex items-center rounded-[3px] border border-[color:var(--line)] bg-[color-mix(in_srgb,var(--surface)_36%,transparent)] px-2.5 py-1.5 text-xs leading-none text-foreground"
            >
              {genre}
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
            {`${selectedGenres.length} / ${MAX_FAVORITE_GENRES} picked`}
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
                  {genre}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
};

const MORE = ["", "one", "two", "three", "four"];

// "I mostly watch Science Fiction, Drama and Thriller + one more."
const toGenreSentence = (genres: FavoriteGenre[]) => {
  if (genres.length === 0) return "On my profile: I haven't picked any genres yet.";
  const listed =
    genres.length === 1
      ? genres[0]
      : `${genres.slice(0, -1).join(", ")} and ${genres[genres.length - 1]}`;
  const remaining = MAX_FAVORITE_GENRES - genres.length;
  return `On my profile: I mostly watch ${listed}${remaining > 0 ? ` + ${MORE[remaining]} more` : ""}.`;
};
