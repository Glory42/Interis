import { SettingsSectionSkeleton } from "@/components/ui/PageSkeletons";
import { fieldInput } from "@/components/ui/FormField";
import { AtSign, Camera, Globe, MapPin, Quote } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
} from "@/lib/username";
import { ProfileSocialLinksFields } from "@/features/settings/components/profile/ProfileSocialLinksFields";
import { useProfileSettingsDraft } from "@/features/settings/components/profile/ProfileSettingsDraftContext";
import { useProfileImageUpload } from "@/features/settings/hooks/useProfileImageUpload";

const LABEL_CLASS =
  "mb-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-foreground";

const LABEL_ICON = "size-3 text-[color:var(--faint)]";

export const SettingsProfileSection = () => {
  const { t } = useTranslation();
  const draft = useProfileSettingsDraft();
  const { user } = draft;

  const {
    avatarInputRef,
    acceptValue,
    isAvatarUploading,
    avatarUploadError,
    avatarUploadSuccess,
    openAvatarPicker,
    handleAvatarFileChange,
  } = useProfileImageUpload(user);

  if (!user) {
    return <SettingsSectionSkeleton label={t("settings.profile.loading")} />;
  }

  const avatarImage = user.avatarUrl ?? null;
  const avatarInitial = user.username.slice(0, 1).toUpperCase() || "U";

  return (
    <div className="flex min-w-0 flex-col gap-[18px]">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={openAvatarPicker}
          disabled={isAvatarUploading}
          className="group relative size-14 shrink-0 cursor-pointer overflow-hidden rounded-full border border-primary/40 bg-primary/10"
          aria-label={t("settings.profile.changeAvatar")}
        >
          {avatarImage ? (
            <img
              src={avatarImage}
              alt={t("settings.profile.avatarAlt", { username: user.username })}
              className="size-full object-cover"
            />
          ) : (
            <span className="grid size-full place-items-center font-display text-xl font-bold text-primary">
              {avatarInitial}
            </span>
          )}
          <span className="absolute inset-0 grid place-items-center bg-background/60 text-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <Camera className="size-4" aria-hidden="true" />
          </span>
        </button>
        <div className="min-w-0">
          <p className="text-[11px] leading-snug text-muted-foreground">
            {t("settings.profile.avatarHint")}
          </p>
          {avatarUploadError ? <p className="mt-1 text-[11px] text-destructive">{avatarUploadError}</p> : null}
          {avatarUploadSuccess ? <p className="mt-1 text-[11px] text-primary">{avatarUploadSuccess}</p> : null}
        </div>
        <input
          ref={avatarInputRef}
          type="file"
          accept={acceptValue}
          className="hidden"
          onChange={handleAvatarFileChange}
        />
      </div>

      <div>
        <label htmlFor="settings-username" className={LABEL_CLASS}>
          <AtSign aria-hidden className={LABEL_ICON} />
          {t("settings.profile.fields.username")}
        </label>
        <input
          id="settings-username"
          className={fieldInput}
          placeholder={t("settings.profile.fields.usernamePlaceholder")}
          value={draft.username}
          onChange={(event) => draft.setUsername(event.target.value)}
          minLength={USERNAME_MIN_LENGTH}
          maxLength={USERNAME_MAX_LENGTH}
          required
        />
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <div>
          <label htmlFor="settings-location" className={LABEL_CLASS}>
            <MapPin aria-hidden className={LABEL_ICON} />
            {t("settings.profile.fields.location")}
          </label>
          <input
            id="settings-location"
            className={fieldInput}
            placeholder={t("settings.profile.fields.locationPlaceholder")}
            value={draft.location}
            onChange={(event) => draft.setLocation(event.target.value)}
            maxLength={100}
          />
        </div>
        <div>
          <label htmlFor="settings-website" className={LABEL_CLASS}>
            <Globe aria-hidden className={LABEL_ICON} />
            {t("settings.profile.fields.website")}
          </label>
          <input
            id="settings-website"
            className={fieldInput}
            placeholder="https://…"
            value={draft.socials.website ?? ""}
            onChange={(event) => draft.handleSocialChange("website", event.target.value)}
            maxLength={200}
          />
        </div>
      </div>

      <div>
        <label htmlFor="settings-bio" className={LABEL_CLASS}>
          <Quote aria-hidden className={LABEL_ICON} />
          {t("settings.profile.fields.bio")}
        </label>
        <textarea
          id="settings-bio"
          aria-label={t("settings.profile.fields.bio")}
          rows={4}
          className={`${fieldInput} min-h-[126px] resize-y font-serif text-base italic leading-[1.45]`}
          placeholder={t("settings.profile.fields.bioPlaceholder")}
          value={draft.bio}
          onChange={(event) => draft.setBio(event.target.value)}
          maxLength={300}
        />
        <p className="mt-1 text-[11px] text-muted-foreground">
          {t("settings.profile.fields.bioCount", { length: draft.bio.length })}
        </p>
      </div>

      <ProfileSocialLinksFields
        values={draft.socials}
        onChange={draft.handleSocialChange}
      />
    </div>
  );
};
