import { SettingsSectionSkeleton } from "@/components/ui/PageSkeletons";
import { useState, type FormEvent } from "react";
import { Camera, Globe } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  normalizeUsername,
  validateUsernameInput,
} from "@/features/auth/username";
import { useUpdateMyProfile } from "@/features/profile/hooks/useProfile";
import { socialInputsFromProfile } from "@/features/profile/socials";
import { ProfileSocialLinksFields } from "@/features/settings/components/profile/ProfileSocialLinksFields";
import { useProfileImageUpload } from "@/features/settings/hooks/useProfileImageUpload";
import { isApiError } from "@/lib/api-client";
import {
  PROFILE_SOCIAL_PLATFORMS,
  type ProfileSocialPlatform,
  type ProfileSocials,
  type ProfileSocialsInput,
  type UpdateProfileInput,
} from "@/types/api";

export const SettingsProfileSection = () => {
  const { user, isUserLoading, updateIdentity, isUpdateIdentityPending } = useAuth();
  const updateProfileMutation = useUpdateMyProfile();

  const [username, setUsername] = useState(() => user?.username ?? "");
  const [bio, setBio] = useState(() => user?.bio ?? "");
  const [location, setLocation] = useState(() => user?.location ?? "");
  const [socials, setSocials] = useState<ProfileSocials>(() =>
    socialInputsFromProfile(user?.socials),
  );

  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const {
    avatarInputRef,
    acceptValue,
    isAvatarUploading,
    avatarUploadError,
    avatarUploadSuccess,
    openAvatarPicker,
    handleAvatarFileChange,
  } = useProfileImageUpload(user);

  if (isUserLoading || !user) {
    return <SettingsSectionSkeleton label="Loading profile settings" />;
  }

  const isSaving = isUpdateIdentityPending || updateProfileMutation.isPending;

  const handleSaveChanges = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaveError(null);
    setSaveSuccess(null);

    const normalizedUsername = normalizeUsername(username);
    const normalizedBio = bio.trim();
    const normalizedLocation = location.trim();

    const usernameValidationError = validateUsernameInput(normalizedUsername);
    if (usernameValidationError) {
      setSaveError(usernameValidationError);
      return;
    }

    const hasUsernameChanged = normalizedUsername !== user.username;
    const hasBioChanged = normalizedBio !== (user.bio ?? "");
    const hasLocationChanged = normalizedLocation !== (user.location ?? "");

    const socialsPatch: ProfileSocialsInput = {};
    for (const platform of PROFILE_SOCIAL_PLATFORMS) {
      const nextValue = (socials[platform] ?? "").trim();
      const currentValue = user.socials?.[platform] ?? "";
      if (nextValue !== currentValue) {
        socialsPatch[platform] = nextValue;
      }
    }
    const hasSocialsChanged = Object.keys(socialsPatch).length > 0;

    if (!hasUsernameChanged && !hasBioChanged && !hasLocationChanged && !hasSocialsChanged) {
      setSaveSuccess("No changes to save.");
      return;
    }

    try {
      if (hasUsernameChanged) {
        await updateIdentity({
          username: normalizedUsername,
        });
      }

      if (hasBioChanged || hasLocationChanged || hasSocialsChanged) {
        const updatePayload: UpdateProfileInput = {
          bio: normalizedBio,
          location: normalizedLocation,
        };
        if (hasSocialsChanged) {
          updatePayload.socials = socialsPatch;
        }

        const updated = await updateProfileMutation.mutateAsync(updatePayload);
        if (hasSocialsChanged) {
          setSocials(socialInputsFromProfile(updated.socials));
        }
      }

      setSaveSuccess("Profile settings saved.");
    } catch (error) {
      setSaveError(
        isApiError(error)
          ? error.message
          : "Could not save profile settings right now.",
      );
    }
  };

  const handleSocialChange = (platform: ProfileSocialPlatform, value: string) => {
    setSocials((current) => ({ ...current, [platform]: value }));
  };

  const avatarImage = user.avatarUrl ?? null;
  const avatarInitial = user.username.slice(0, 1).toUpperCase() || "U";

  return (
    <div className="space-y-6">
      <form onSubmit={(event) => void handleSaveChanges(event)} className="border p-6 shell-border surface">
        <p className="mb-6 text-lg font-bold text-foreground">Profile Info</p>

        <div className="flex flex-col gap-8 sm:flex-row">
          <div className="shrink-0 sm:w-40">
            <button
              type="button"
              onClick={openAvatarPicker}
              disabled={isAvatarUploading}
              className="group relative h-20 w-20 overflow-hidden rounded-full border-2 shell-border"
              aria-label="Change avatar"
            >
              {avatarImage ? (
                <img
                  src={avatarImage}
                  alt={`${user.username} avatar`}
                  className="h-full w-full object-cover"
                  style={{
                    backgroundColor: "color-mix(in srgb, var(--primary) 8%, transparent)",
                  }}
                />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center font-mono text-3xl font-bold shell-accent"
                  style={{
                    backgroundColor: "color-mix(in srgb, var(--primary) 8%, transparent)",
                  }}
                >
                  <span>{avatarInitial}</span>
                </div>
              )}

              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                <Camera className="h-5 w-5 text-white" aria-hidden="true" />
                <span className="text-[11px] font-medium text-white">
                  {isAvatarUploading ? "Uploading..." : "Change"}
                </span>
              </div>
            </button>

            <p className="mt-3 text-sm font-semibold text-foreground">{user.username}</p>
            <p className="mt-1 text-xs shell-muted">JPEG, PNG or WebP · max 10MB</p>

            {avatarUploadError ? (
              <p className="mt-2 text-xs text-destructive">{avatarUploadError}</p>
            ) : null}

            {avatarUploadSuccess ? (
              <p className="mt-2 text-xs shell-accent">{avatarUploadSuccess}</p>
            ) : null}

            <input
              ref={avatarInputRef}
              type="file"
              accept={acceptValue}
              className="hidden"
              onChange={handleAvatarFileChange}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-3 border-t pt-6 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0 shell-row-border">
            <div>
              <label className="mb-1 block text-xs font-medium shell-muted" htmlFor="settings-username">
                Username
              </label>
              <input
                id="settings-username"
                className="w-full rounded-lg border bg-transparent px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-[color:var(--shell-accent)] shell-border shell-input"
                placeholder="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                minLength={USERNAME_MIN_LENGTH}
                maxLength={USERNAME_MAX_LENGTH}
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium shell-muted" htmlFor="settings-bio">
                Bio
              </label>
              <textarea
                id="settings-bio"
                rows={3}
                className="w-full resize-none rounded-lg border bg-transparent px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-[color:var(--shell-accent)] shell-border shell-input shell-bio"
                placeholder="Write something about yourself..."
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                maxLength={300}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium shell-muted" htmlFor="settings-location">
                Location
              </label>

              <div className="relative">
                <Globe
                  className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 shell-muted"
                  aria-hidden="true"
                />
                <input
                  id="settings-location"
                  className="w-full rounded-lg border bg-transparent py-2 pl-8 pr-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-[color:var(--shell-accent)] shell-border shell-input"
                  placeholder="City, Country"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  maxLength={100}
                />
              </div>
            </div>

            <ProfileSocialLinksFields values={socials} onChange={handleSocialChange} />

            {saveError ? (
              <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {saveError}
              </p>
            ) : null}

            {saveSuccess ? (
              <p role="status" className="border px-3 py-2 text-sm shell-border shell-accent shell-active-pill">
                {saveSuccess}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-full px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              style={{ background: "var(--shell-accent)", color: "var(--primary-foreground)" }}
            >
              {isSaving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
