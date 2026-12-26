import {
  buildSocialsPatch,
  buildUpdatedSocials,
  normalizeSocialValue,
  SocialLinkValidationError,
} from "@interis/core";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { normalizeUsername, validateUsernameInput } from "@/lib/username";
import { useUpdateMyProfile } from "@/features/profile/hooks/useProfile";
import { socialInputsFromProfile } from "@/components/profile/profile-socials";
import {
  FAVORITE_GENRE_OPTIONS,
  MAX_FAVORITE_GENRES,
} from "@/features/settings/model/settings.constants";
import { localizedApiErrorMessage } from "@/lib/api-error-message";
import { socialLinkErrorMessage } from "@/features/settings/model/social-link-error";
import type {
  FavoriteGenre,
  MeProfile,
  ProfileSocialPlatform,
  ProfileSocials,
  UpdateProfileInput,
} from "@/types/api";
import { buildTopPickPayload } from "../components/sections/favorites/models";
import { useSettingsTopPicksDraft } from "../components/sections/favorites/useSettingsTopPicksDraft";

type SavedProfileSnapshot = {
  username: string;
  bio: string;
  location: string;
  socials: ProfileSocials;
};

const toUniqueKnownGenres = (
  genres: FavoriteGenre[] | null | undefined,
): FavoriteGenre[] => {
  if (!genres || genres.length === 0) return [];
  const allowed = new Set(FAVORITE_GENRE_OPTIONS);
  const seen = new Set<FavoriteGenre>();
  return genres.filter((genre) => {
    if (!allowed.has(genre) || seen.has(genre)) return false;
    seen.add(genre);
    return true;
  });
};

const arraysEqual = (left: readonly string[], right: readonly string[]) =>
  left.length === right.length && left.every((value, index) => value === right[index]);

const snapshotFromUser = (user: MeProfile): SavedProfileSnapshot => ({
  username: user.username,
  bio: user.bio ?? "",
  location: user.location ?? "",
  socials: socialInputsFromProfile(user.socials),
});

export const useProfileSettingsDraft = (user: MeProfile) => {
  const { t } = useTranslation();
  const { updateIdentity, isUpdateIdentityPending } = useAuth();
  const updateProfileMutation = useUpdateMyProfile();

  const [username, setUsernameValue] = useState(user.username);
  const [bio, setBioValue] = useState(user.bio ?? "");
  const [location, setLocationValue] = useState(user.location ?? "");
  const [socials, setSocials] = useState<ProfileSocials>(() =>
    socialInputsFromProfile(user.socials),
  );
  const [selectedGenres, setSelectedGenres] = useState<FavoriteGenre[]>(() =>
    toUniqueKnownGenres(user.favoriteGenres),
  );
  const [savedProfile, setSavedProfile] = useState<SavedProfileSnapshot>(() =>
    snapshotFromUser(user),
  );
  const [savedGenres, setSavedGenres] = useState<FavoriteGenre[]>(() =>
    toUniqueKnownGenres(user.favoriteGenres),
  );
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [isSavingLocal, setIsSavingLocal] = useState(false);

  const clearNotice = () => {
    setSaveError(null);
    setSaveSuccess(null);
  };

  const topPicks = useSettingsTopPicksDraft(user.username, clearNotice);

  const setUsername = (value: string) => {
    clearNotice();
    setUsernameValue(value);
  };
  const setBio = (value: string) => {
    clearNotice();
    setBioValue(value);
  };
  const setLocation = (value: string) => {
    clearNotice();
    setLocationValue(value);
  };
  const handleSocialChange = (platform: ProfileSocialPlatform, value: string) => {
    clearNotice();
    setSocials((current) => ({ ...current, [platform]: value }));
  };
  const toggleGenre = (genre: FavoriteGenre) => {
    if (isSavingLocal) return;
    clearNotice();
    setSelectedGenres((current) => {
      if (current.includes(genre)) return current.filter((item) => item !== genre);
      if (current.length >= MAX_FAVORITE_GENRES) return current;
      return [...current, genre];
    });
  };

  const normalizedUsername = normalizeUsername(username);
  const socialsPatch = buildSocialsPatch(savedProfile.socials, socials);
  const isDirty =
    normalizedUsername !== savedProfile.username ||
    bio.trim() !== savedProfile.bio ||
    location.trim() !== savedProfile.location ||
    Object.keys(socialsPatch).length > 0 ||
    !arraysEqual(selectedGenres, savedGenres) ||
    topPicks.isDirty;

  const isSaving =
    isSavingLocal || isUpdateIdentityPending || updateProfileMutation.isPending;

  const saveChanges = async () => {
    if (isSaving || !isDirty) return;
    setSaveError(null);
    setSaveSuccess(null);

    const desired = {
      username: normalizedUsername,
      bio: bio.trim(),
      location: location.trim(),
      socials,
      genres: [...selectedGenres],
      movieSlots: topPicks.movieSlots,
      serialSlots: topPicks.serialSlots,
    };

    const usernameNeedsSave = desired.username !== savedProfile.username;
    if (usernameNeedsSave) {
      const validationError = validateUsernameInput(desired.username);
      if (validationError) {
        setSaveError(validationError);
        return;
      }
    }

    const nextSocialsPatch = buildSocialsPatch(savedProfile.socials, desired.socials);
    for (const platform of Object.keys(nextSocialsPatch) as ProfileSocialPlatform[]) {
      try {
        normalizeSocialValue(platform, nextSocialsPatch[platform] ?? "");
      } catch (error) {
        if (error instanceof SocialLinkValidationError) {
          setSaveError(socialLinkErrorMessage(error));
          return;
        }
        throw error;
      }
    }
    const socialsNeedSave = Object.keys(nextSocialsPatch).length > 0;
    const bioNeedsSave = desired.bio !== savedProfile.bio;
    const locationNeedsSave = desired.location !== savedProfile.location;
    const genresNeedSave = !arraysEqual(desired.genres, savedGenres);
    const topPicksNeedSave = topPicks.isDirty;

    const payload: UpdateProfileInput = {};
    if (bioNeedsSave) payload.bio = desired.bio;
    if (locationNeedsSave) payload.location = desired.location;
    if (socialsNeedSave) payload.socials = nextSocialsPatch;
    if (genresNeedSave) payload.favoriteGenres = desired.genres;
    if (topPicksNeedSave) {
      payload.topPicks = [
        buildTopPickPayload(1, desired.movieSlots),
        buildTopPickPayload(2, desired.serialSlots),
      ];
    }
    const profileNeedsSave = Object.keys(payload).length > 0;
    if (!usernameNeedsSave && !profileNeedsSave) return;

    setIsSavingLocal(true);
    let nextSaved = { ...savedProfile };
    let savedPartially = false;
    try {
      const identityPromise = usernameNeedsSave
        ? updateIdentity({ username: desired.username })
        : Promise.resolve();
      const profilePromise = profileNeedsSave
        ? updateProfileMutation.mutateAsync(payload)
        : Promise.resolve(null);
      const [identityResult, profileResult] = await Promise.allSettled([
        identityPromise,
        profilePromise,
      ]);

      if (usernameNeedsSave && identityResult.status === "fulfilled") {
        nextSaved = { ...nextSaved, username: desired.username };
        savedPartially = true;
      }

      if (profileResult.status === "fulfilled" && profileResult.value) {
        const updated = profileResult.value;
        const nextSavedSocials = socialsNeedSave
          ? updated.socials != null
            ? socialInputsFromProfile(updated.socials)
            : buildUpdatedSocials(nextSaved.socials, nextSocialsPatch)
          : nextSaved.socials;
        const nextBio = bioNeedsSave
          ? (updated.bio ?? desired.bio)
          : nextSaved.bio;
        const nextLocation = locationNeedsSave
          ? (updated.location ?? desired.location)
          : nextSaved.location;

        nextSaved = {
          ...nextSaved,
          bio: nextBio,
          location: nextLocation,
          socials: nextSavedSocials,
        };
        savedPartially = true;
        if (genresNeedSave) setSavedGenres([...desired.genres]);
        if (topPicksNeedSave) topPicks.commitSaved(desired.movieSlots, desired.serialSlots);

        if (bioNeedsSave) {
          setBioValue((current) => (current.trim() === desired.bio ? nextBio : current));
        }
        if (locationNeedsSave) {
          setLocationValue((current) =>
            current.trim() === desired.location ? nextLocation : current,
          );
        }
        if (socialsNeedSave) {
          setSocials((current) => {
            let next: ProfileSocials | null = null;
            for (const platform of Object.keys(nextSocialsPatch) as ProfileSocialPlatform[]) {
              const desiredValue = (desired.socials[platform] ?? "").trim();
              const currentValue = (current[platform] ?? "").trim();
              if (desiredValue !== currentValue) continue;
              next ??= { ...current };
              next[platform] = nextSavedSocials[platform] ?? "";
            }
            return next ?? current;
          });
        }
      }

      if (identityResult.status === "rejected") throw identityResult.reason;
      if (profileResult.status === "rejected") throw profileResult.reason;

      if (usernameNeedsSave) {
        setUsernameValue((current) =>
          normalizeUsername(current) === desired.username ? desired.username : current,
        );
      }
      setSavedProfile(nextSaved);
      setSaveSuccess(t("settings.status.saved"));
    } catch (error) {
      if (savedPartially) {
        setSavedProfile(nextSaved);
      }
      setSaveError(
        localizedApiErrorMessage(error) ?? t("settings.profile.save.errorFallback"),
      );
    } finally {
      setIsSavingLocal(false);
    }
  };

  return {
    user,
    username,
    setUsername,
    bio,
    setBio,
    location,
    setLocation,
    socials,
    handleSocialChange,
    selectedGenres,
    toggleGenre,
    topPicks,
    isDirty,
    isSaving,
    saveError,
    saveSuccess,
    saveChanges,
  };
};

export type ProfileSettingsDraft = ReturnType<typeof useProfileSettingsDraft>;
