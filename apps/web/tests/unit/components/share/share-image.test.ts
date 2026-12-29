import { afterEach, describe, expect, it, vi } from "vitest";
import { shareNatively } from "@/lib/share-image";

const baseInput = {
  title: "Demo's 2026 Interis Wrap",
  text: "My Interis Wrap on Interis.",
  url: "https://interis.example/recap/demo/2026",
  imageFileName: "interis-2026-wrap.jpg",
};

const imageUrl =
  "https://interis.example/api/public/og/recap-story/demo/2026.jpg?theme=null-log";

const setNavigator = (values: Record<string, unknown>) => {
  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(navigator, key, { configurable: true, value });
  }
};

describe("shareNatively", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    for (const key of ["share", "canShare"]) {
      Reflect.deleteProperty(navigator, key);
    }
  });

  it("attaches the card image when file sharing is supported", async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(new Blob(["jpeg"], { type: "image/jpeg" }), {
          status: 200,
          headers: { "content-type": "image/jpeg" },
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const share = vi.fn(async () => undefined);
    const canShare = vi.fn(() => true);
    setNavigator({ share, canShare });

    const result = await shareNatively({ ...baseInput, imageUrl });

    expect(result).toBe("shared");
    expect(fetchMock).toHaveBeenCalledWith(imageUrl);
    expect(share).toHaveBeenCalledTimes(1);
    const data = share.mock.calls[0]![0] as ShareData & { files?: File[] };
    expect(data.title).toBe(baseInput.title);
    expect(data.text).toBe(baseInput.text);
    expect(data.url).toBe(baseInput.url);
    expect(data.files?.[0]?.name).toBe("interis-2026-wrap.jpg");
    expect(data.files?.[0]?.type).toBe("image/jpeg");
    expect(canShare).toHaveBeenCalledWith({ files: [data.files?.[0]] });
  });

  it("falls back to link-only share when file sharing is unsupported", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(new Blob(["jpeg"], { type: "image/jpeg" }), {
            status: 200,
            headers: { "content-type": "image/jpeg" },
          }),
      ),
    );
    const share = vi.fn(async () => undefined);
    setNavigator({ share, canShare: () => false });

    const result = await shareNatively({ ...baseInput, imageUrl });

    expect(result).toBe("shared");
    const data = share.mock.calls[0]![0] as ShareData & { files?: File[] };
    expect(data.files).toBeUndefined();
  });

  it("skips the card fetch and shares link-only when canShare is unavailable", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const share = vi.fn(async () => undefined);
    setNavigator({ share });

    const result = await shareNatively({ ...baseInput, imageUrl });

    expect(result).toBe("shared");
    expect(fetchMock).not.toHaveBeenCalled();
    const data = share.mock.calls[0]![0] as ShareData & { files?: File[] };
    expect(data.files).toBeUndefined();
  });

  it("shares the link without the card when the image fetch fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 500 })),
    );
    const share = vi.fn(async () => undefined);
    setNavigator({ share, canShare: () => true });

    const result = await shareNatively({ ...baseInput, imageUrl });

    expect(result).toBe("shared");
    expect(share).toHaveBeenCalledWith({
      title: baseInput.title,
      text: baseInput.text,
      url: baseInput.url,
    });
  });
});
