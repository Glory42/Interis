import {
  PROFILE_SOCIAL_PLATFORM_CONFIG,
  type ProfileSocialPlatform,
} from "@interis/core";
import { translate } from "@/features/locale/i18n";

// One localized label for social platforms in settings, errors and profile headers.
export const socialPlatformLabel = (platform: ProfileSocialPlatform): string =>
  platform === "website"
    ? translate("settings.profile.fields.website")
    : PROFILE_SOCIAL_PLATFORM_CONFIG[platform].label;
