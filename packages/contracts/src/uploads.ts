import { z } from "zod";
import { profileUpdateResponseSchema, successResponseSchema } from "./shared";

export const uploadAvatarContentTypeSchema = z.enum(["image/jpeg", "image/png", "image/webp"]);

export const requestUploadInputSchema = z.object({
  uploadType: z.literal("avatar"),
  contentType: uploadAvatarContentTypeSchema,
  fileSizeBytes: z.number().int().positive().max(10 * 1024 * 1024),
});

export const confirmUploadInputSchema = z.object({
  uploadType: z.literal("avatar"),
  publicUrl: z.string().url(),
});

export const uploadRequestResponseSchema = z
  .object({
    signedUrl: z.string(),
    publicUrl: z.string(),
  })
  .passthrough();

export const uploadConfirmResponseSchema = profileUpdateResponseSchema;
export const uploadSuccessResponseSchema = successResponseSchema;

export type RequestUploadInput = z.infer<typeof requestUploadInputSchema>;
export type ConfirmUploadInput = z.infer<typeof confirmUploadInputSchema>;
export type UploadRequestResponse = z.infer<typeof uploadRequestResponseSchema>;
