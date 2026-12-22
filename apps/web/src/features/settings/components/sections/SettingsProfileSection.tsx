import { Button } from "@/components/ui/button";
import { SettingsSectionSkeleton } from "@/components/ui/PageSkeletons";
import { useState, type FormEvent } from "react";
import { AtSign, Camera, Globe } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  normalizeUsername,
  validateUsernameInput,
} from "@/features/auth/username";
import { useUpdateMyProfile } from "@/features/profile/hooks/useProfile";
import { socialInputsFromProfile } from "@/features/profile/socials";
import { ProfilePreviewCard } from "@/features/settings/components/profile/ProfilePreviewCard";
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

const FIELD_CLASS =
  "w-full rounded-[3px] border bg-transparent px-3 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground/50 hover:border-[color:var(--line-strong)] focus:outline-none focus:ring-1 focus:ring-[color:var(--shell-accent)] shell-border shell-input";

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
    <form onSubmit={(event) => void handleSaveChanges(event)} className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4 shell-row-border">
        <div>
          <h2 className="display-4 text-foreground">Profile Info</h2>
          <p className="body-s mt-1 text-muted-foreground">Update how you appear on your profile.</p>
        </div>
        <Button type="submit" size="lg" disabled={isSaving}>
          {isSaving ? "Saving..." : "Save changes"}
        </Button>
      </div>

      {saveError ? (
        <p role="alert" className="rounded-[3px] border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {saveError}
        </p>
      ) : null}

      {saveSuccess ? (
        <p role="status" className="body-s border px-3 py-2 shell-border shell-accent shell-active-pill">
          {saveSuccess}
        </p>
      ) : null}

      <div className="grid items-start gap-8 2xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-7">
          <section className="space-y-4">
            <div>
              <h3 className="kicker text-muted-foreground">Identity</h3>
              <p className="body-s mt-1 text-muted-foreground">Your photo, username and location.</p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
              <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-start">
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

                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Camera className="h-5 w-5 text-white" aria-hidden="true" />
                    <span className="text-[11px] font-medium text-white">
                      {isAvatarUploading ? "Uploading..." : "Change"}
                    </span>
                  </div>
                </button>

                <div className="sm:max-w-28">
                  <button
                    type="button"
                    onClick={openAvatarPicker}
                    disabled={isAvatarUploading}
                    className="text-xs font-semibold shell-accent hover:underline disabled:opacity-50"
                  >
                    Change photo
                  </button>
                  <p className="mt-1 text-[11px] leading-snug shell-muted">JPEG, PNG or WebP · max 10MB</p>
                </div>
              </div>

              <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium shell-muted" htmlFor="settings-username">
                    Username
                  </label>
                  <div className="relative">
                    <AtSign className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 shell-muted" aria-hidden="true" />
                    <input
                      id="settings-username"
                      className={`${FIELD_CLASS} pl-8`}
                      placeholder="username"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      minLength={USERNAME_MIN_LENGTH}
                      maxLength={USERNAME_MAX_LENGTH}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium shell-muted" htmlFor="settings-location">
                    Location
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 shell-muted" aria-hidden="true" />
                    <input
                      id="settings-location"
                      className={`${FIELD_CLASS} pl-8`}
                      placeholder="City, Country"
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      maxLength={100}
                    />
                  </div>
                </div>
              </div>
            </div>

            {avatarUploadError ? (
              <p className="text-xs text-destructive">{avatarUploadError}</p>
            ) : null}

            {avatarUploadSuccess ? (
              <p className="text-xs shell-accent">{avatarUploadSuccess}</p>
            ) : null}

            <input
              ref={avatarInputRef}
              type="file"
              accept={acceptValue}
              className="hidden"
              onChange={handleAvatarFileChange}
            />
          </section>

          <section className="space-y-3 border-t pt-6 shell-row-border">
            <div>
              <h3 className="kicker text-muted-foreground">Bio</h3>
            </div>
            <textarea
              id="settings-bio"
              aria-label="Bio"
              rows={4}
              className={`${FIELD_CLASS} resize-none shell-bio`}
              placeholder="Write something about yourself..."
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              maxLength={300}
            />
          </section>

          <div className="border-t pt-6 shell-row-border">
            <ProfileSocialLinksFields values={socials} onChange={handleSocialChange} />
          </div>
        </div>

        <ProfilePreviewCard
          username={username}
          location={location}
          bio={bio}
          avatarUrl={avatarImage}
          socials={socials}
        />
      </div>
    </form>
  );
};
