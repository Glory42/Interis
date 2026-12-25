import { afterEach, describe, expect, it, vi } from "vitest";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { uploadImageToSignedUrl } from "@/features/uploads/api";

afterEach(() => vi.unstubAllGlobals());

describe("upload errors in Turkish", () => {
  it("throws the localized message when the signed URL upload fails", async () => {
    setActiveLocale("tr", { persist: false });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 500 })));
    await expect(
      uploadImageToSignedUrl({
        signedUrl: "https://upload.example/put",
        file: new File(["image"], "avatar.png", { type: "image/png" }),
        contentType: "image/png",
      }),
    ).rejects.toThrow("Görsel dosyası yüklenemedi.");
  });

  it("keeps the English message for English users", async () => {
    setActiveLocale("en", { persist: false });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 500 })));
    await expect(
      uploadImageToSignedUrl({
        signedUrl: "https://upload.example/put",
        file: new File(["image"], "avatar.png", { type: "image/png" }),
        contentType: "image/png",
      }),
    ).rejects.toThrow("Could not upload image file.");
  });
});
