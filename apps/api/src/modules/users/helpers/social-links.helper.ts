import {
  buildUpdatedSocials as buildUpdatedSocialsCore,
  normalizeSocialValue as normalizeSocialValueCore,
  SocialLinkValidationError,
  type ProfileSocialPlatform,
  type ProfileSocialValues,
} from "@interis/core";
import { BadRequestError } from "../../../commons/errors/app-error";

const asBadRequest = <T>(operation: () => T): T => {
  try {
    return operation();
  } catch (error) {
    if (error instanceof SocialLinkValidationError) {
      throw new BadRequestError(error.message);
    }
    throw error;
  }
};

export const normalizeSocialValue = (
  platform: ProfileSocialPlatform,
  raw: string,
): string | null => asBadRequest(() => normalizeSocialValueCore(platform, raw));

export const buildUpdatedSocials = (
  existing: ProfileSocialValues,
  patch: ProfileSocialValues,
): ProfileSocialValues => asBadRequest(() => buildUpdatedSocialsCore(existing, patch));
