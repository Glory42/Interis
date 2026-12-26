import type { ProfileSocialPlatform, SocialLinkErrorCode } from "@interis/core";
import { translate } from "@/features/locale/i18n";
import { socialPlatformLabel } from "@/lib/social-platform-label";

type SocialLinkErrorLike = {
  code: SocialLinkErrorCode;
  platform?: ProfileSocialPlatform;
  host?: string;
};

// Maps core social-link validation/detection codes to localized copy; the
// core messages stay English because the public API exposes them directly.
export const socialLinkErrorMessage = ({
  code,
  platform,
  host,
}: SocialLinkErrorLike): string => {
  const platformLabel = platform ? socialPlatformLabel(platform) : "";

  switch (code) {
    case "invalidHandle":
      return translate("settings.profile.socials.errors.invalidHandle", {
        platform: platformLabel,
      });
    case "wrongHost":
      return translate("settings.profile.socials.errors.wrongHost", {
        platform: platformLabel,
      });
    case "profileLinkOrHandle":
      return translate("settings.profile.socials.errors.profileLinkOrHandle", {
        platform: platformLabel,
      });
    case "pasteProfileLink":
      return translate("settings.profile.socials.errors.pasteProfileLink");
    case "httpScheme":
      return translate("settings.profile.socials.errors.httpScheme");
    case "invalidLink":
      return translate("settings.profile.socials.errors.invalidLink");
    case "fullProfileLink":
      return translate("settings.profile.socials.errors.fullProfileLink", {
        host: host ?? "",
      });
    case "invalidProfile":
      return translate("settings.profile.socials.errors.invalidProfile");
  }
};
