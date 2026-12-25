import { translate } from "@/features/locale/i18n";
import { apiRequest } from "@/lib/api-client";
import {
  confirmUploadInputSchema,
  requestUploadInputSchema,
  uploadRequestResponseSchema,
  type RequestUploadInput,
} from "@/types/api";

export type ProfileUploadType = RequestUploadInput["uploadType"];
export type ProfileUploadContentType = RequestUploadInput["contentType"];

export const requestProfileImageUpload = async (
  input: RequestUploadInput,
): Promise<{ signedUrl: string; publicUrl: string }> => {
  const payload = requestUploadInputSchema.parse(input);
  const response = await apiRequest<unknown, typeof payload>(
    "/api/uploads/request",
    {
      method: "POST",
      body: payload,
    },
  );

  return uploadRequestResponseSchema.parse(response);
};

export const uploadImageToSignedUrl = async (input: {
  signedUrl: string;
  file: File;
  contentType: ProfileUploadContentType;
}): Promise<void> => {
  const response = await fetch(input.signedUrl, {
    method: "PUT",
    body: input.file,
    headers: {
      "content-type": input.contentType,
    },
  });

  if (!response.ok) {
    throw new Error(translate("uploads.errors.uploadFailed"));
  }
};

export const confirmProfileImageUpload = async (input: {
  uploadType: ProfileUploadType;
  publicUrl: string;
}): Promise<void> => {
  const payload = confirmUploadInputSchema.parse(input);
  await apiRequest<unknown, typeof payload>("/api/uploads/confirm", {
    method: "POST",
    body: payload,
  });
};
