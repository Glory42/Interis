import type { WidenStrings } from "../types";
import type { enUploads } from "../en/uploads";

export const trUploads = {
  errors: {
    uploadFailed: "Görsel dosyası yüklenemedi.",
  },
} as const satisfies WidenStrings<typeof enUploads>;
