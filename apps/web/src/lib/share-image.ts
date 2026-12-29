export type NativeShareResult = "shared" | "dismissed" | "unsupported" | "failed";

export const canNativeShare = (): boolean =>
  typeof navigator !== "undefined" && typeof navigator.share === "function";

export const loadShareImageBlob = async (url: string): Promise<Blob> => {
  const response = await fetch(url);
  if (!response.ok) throw new Error("share-image-failed");
  return response.blob();
};

export const triggerDownloadBlob = (blob: Blob, fileName: string): void => {
  if (typeof URL.createObjectURL !== "function") return;
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(objectUrl);
};

export const downloadShareImage = async (url: string, fileName: string): Promise<boolean> => {
  try {
    const blob = await loadShareImageBlob(url);
    triggerDownloadBlob(blob, fileName);
    return true;
  } catch {
    return false;
  }
};

const toPngBlob = async (blob: Blob): Promise<Blob> => {
  if (blob.type === "image/png") return blob;
  if (typeof createImageBitmap !== "function" || typeof document === "undefined") return blob;
  try {
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context || typeof canvas.toBlob !== "function") return blob;
    context.drawImage(bitmap, 0, 0);
    bitmap.close?.();
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => (result ? resolve(result) : reject(new Error("png-failed"))),
        "image/png",
      );
    });
  } catch {
    return blob;
  }
};

export const copyShareImage = async (url: string): Promise<boolean> => {
  if (typeof navigator === "undefined" || !navigator.clipboard?.write) return false;
  if (typeof ClipboardItem !== "function") return false;
  try {
    const image = await toPngBlob(await loadShareImageBlob(url));
    await navigator.clipboard.write([new ClipboardItem({ "image/png": image })]);
    return true;
  } catch {
    return false;
  }
};

export const shareNatively = async (input: {
  title: string;
  text: string;
  url: string;
  imageUrl?: string | null;
  imageFileName?: string;
}): Promise<NativeShareResult> => {
  if (!canNativeShare()) return "unsupported";
  const data: ShareData = { title: input.title, text: input.text, url: input.url };
  if (input.imageUrl && typeof navigator.canShare === "function") {
    try {
      const blob = await loadShareImageBlob(input.imageUrl);
      const file = new File([blob], input.imageFileName ?? "interis-share.jpg", {
        type: blob.type || "image/jpeg",
      });
      if (navigator.canShare({ files: [file] })) {
        data.files = [file];
      }
    } catch {
      // Share the link without the card if the image cannot be fetched.
    }
  }
  try {
    await navigator.share(data);
    return "shared";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return "dismissed";
    return "failed";
  }
};
