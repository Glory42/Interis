import { describe, expect, it } from "bun:test";
import type { ShareCard } from "../../../src/infrastructure/share-cards";
import { createCardRenderCache } from "../../../src/modules/public/services/public-card.service";
import type { ShareCardRender } from "../../../src/modules/public/services/share-card.registry";

const card: ShareCard = { image: Buffer.from([0xff, 0xd8, 0xff]), complete: true };
const rendered: ShareCardRender = { card, version: "v1" };

describe("createCardRenderCache", () => {
  it("keeps a timed-out render running and caches its result for the next request", async () => {
    let finishRender!: (value: ShareCardRender | null) => void;
    const pendingRender = new Promise<ShareCardRender | null>((resolve) => {
      finishRender = resolve;
    });
    let renderCalls = 0;
    const render = createCardRenderCache({
      render: async () => {
        renderCalls += 1;
        return pendingRender;
      },
      timeoutMs: () => 20,
    });

    await expect(render("recap", "ana/2025")).rejects.toThrow("timed out");
    finishRender(rendered);

    expect(await render("recap", "ana/2025")).toBe(card);
    expect(await render("recap", "ana/2025")).toBe(card);
    expect(renderCalls).toBe(1);
  });

  it("does not cache a failed render and retries on the next request", async () => {
    let renderCalls = 0;
    const render = createCardRenderCache({
      render: async () => {
        renderCalls += 1;
        if (renderCalls === 1) throw new Error("render failed");
        return rendered;
      },
    });

    await expect(render("recap", "ana/2025")).rejects.toThrow("render failed");
    expect(await render("recap", "ana/2025")).toBe(card);
    expect(renderCalls).toBe(2);
  });
});
