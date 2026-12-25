import { translate } from "@/features/locale/i18n";
import {
  IMAGE_UPLOAD_MIME_TYPE_SET,
  MAX_IMAGE_UPLOAD_BYTES,
} from "./settings.constants";

export const getImageValidationError = (file: File): string | null => {
  if (!IMAGE_UPLOAD_MIME_TYPE_SET.has(file.type)) {
    return translate("settings.profile.validation.unsupportedType");
  }

  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return translate("settings.profile.validation.tooLarge");
  }

  return null;
};
