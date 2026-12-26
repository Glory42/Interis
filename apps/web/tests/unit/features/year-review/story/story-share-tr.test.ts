import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { shareStoryCard, storyCardUrl } from "@/features/year-review/story/story-share";

const setNavigator = (values: Record<string, unknown>) => {
  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(navigator, key, { configurable: true, value });
  }
};

describe("shareStoryCard (Turkish)", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
    fetchMock = vi.fn(async () =>
      new Response(new Blob(["jpeg"], { type: "image/jpeg" }), {
        status: 200,
        headers: { "content-type": "image/jpeg" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    setNavigator({
      clipboard: { writeText: vi.fn(async () => undefined) },
      canShare: undefined,
      share: undefined,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    for (const key of ["clipboard", "canShare", "share"]) {
      Reflect.deleteProperty(navigator, key);
    }
  });

  it("shares the localized story text and title natively", async () => {
    const share = vi.fn(async () => undefined);
    setNavigator({ canShare: () => true, share });

    const result = await shareStoryCard({
      username: "glory42",
      year: 2025,
      title: "Glory'nin 2025 özeti",
    });

    expect(result).toBe("shared");
    const payload = share.mock.calls[0]![0] as { text: string; title: string; url: string };
    expect(payload.text).toBe("Interis'te yıl özetim.");
    expect(payload.title).toBe("Glory'nin 2025 özeti");
    expect(payload.url).toBe("http://localhost:3000/recap/glory42/2025");
    expect(storyCardUrl("glory42", 2025)).toMatch(/\/api\/public\/og\/recap-story\/glory42\/2025\.jpg\?locale=tr$/);
    expect(fetchMock).toHaveBeenCalledWith(storyCardUrl("glory42", 2025));
  });
});
