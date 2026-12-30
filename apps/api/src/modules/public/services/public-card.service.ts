import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import type { ShareCardKind } from "@interis/core";
import type { ShareCard } from "../../../infrastructure/share-cards";
import {
  getShareCardDefinition,
  SHARE_CARD_CACHE_POLICY,
  type ShareCardRender,
} from "./share-card.registry";

type CardRenderer = (
  kind: ShareCardKind,
  id: string,
  locale: Locale,
  theme?: string,
) => Promise<ShareCardRender | null>;

export type CardRenderCacheOptions = {
  render: CardRenderer;
  timeoutMs?: () => number;
  ttlMs?: number;
  maxEntries?: number;
};

export type RenderCard = (
  kind: ShareCardKind,
  id: string,
  requestedVersion?: string,
  locale?: Locale,
  theme?: string,
) => Promise<ShareCard | null>;

const withTimeout = async <T>(promise: Promise<T>, ms: number): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`Share card render timed out after ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
};

export const createCardRenderCache = (options: CardRenderCacheOptions): RenderCard => {
  const timeoutMs = options.timeoutMs ?? (() => SHARE_CARD_CACHE_POLICY.renderTimeoutMs);
  const ttlMs = options.ttlMs ?? SHARE_CARD_CACHE_POLICY.ttlMs;
  const maxEntries = options.maxEntries ?? SHARE_CARD_CACHE_POLICY.maxEntries;
  const cache = new Map<string, ShareCardRender & { expiresAt: number }>();
  const inFlight = new Map<string, Promise<ShareCardRender | null>>();

  const remember = (key: string, value: ShareCardRender) => {
    // A card missing artwork is served once and re-rendered next time.
    if (!value.card.complete) return;
    if (cache.size >= maxEntries) {
      const oldest = cache.keys().next().value;
      if (oldest !== undefined) cache.delete(oldest);
    }
    cache.set(key, { ...value, expiresAt: Date.now() + ttlMs });
  };

  const startRender = (
    key: string,
    kind: ShareCardKind,
    id: string,
    locale: Locale,
    theme?: string,
  ): Promise<ShareCardRender | null> => {
    let resolveRender!: (result: ShareCardRender | null) => void;
    let rejectRender!: (error: unknown) => void;
    const promise = new Promise<ShareCardRender | null>((resolve, reject) => {
      resolveRender = resolve;
      rejectRender = reject;
    });
    const run = async (): Promise<void> => {
      try {
        const result = await options.render(kind, id, locale, theme);
        if (result) remember(key, result);
        resolveRender(result);
      } catch (error) {
        rejectRender(error);
      } finally {
        if (inFlight.get(key) === promise) inFlight.delete(key);
      }
    };
    inFlight.set(key, promise);
    void run();
    return promise;
  };

  return async (
    kind,
    id,
    requestedVersion,
    locale = DEFAULT_LOCALE,
    theme,
  ): Promise<ShareCard | null> => {
    const key = `${kind}:${id}:${locale}:${theme ?? "default"}`;
    const hit = cache.get(key);
    if (hit && hit.expiresAt > Date.now() && (!requestedVersion || hit.version === requestedVersion)) {
      return hit.card;
    }
    cache.delete(key);

    let pending = inFlight.get(key);
    if (!pending) {
      // The waiter may time out first; the render keeps going so its result is cached
      // for the next request instead of every request restarting from scratch.
      pending = startRender(key, kind, id, locale, theme);
    }

    const result = await withTimeout(pending, timeoutMs());
    return result?.card ?? null;
  };
};

const renderCard = createCardRenderCache({
  render: (kind, id, locale, theme) => getShareCardDefinition(kind).render(id, locale, theme),
  timeoutMs: () => SHARE_CARD_CACHE_POLICY.renderTimeoutMs,
});

export class PublicCardService {
  // Null when the content isn't public; throws when rendering fails or times out.
  static async render(
    kind: ShareCardKind,
    id: string,
    requestedVersion?: string,
    locale: Locale = DEFAULT_LOCALE,
    theme?: string,
  ): Promise<ShareCard | null> {
    return renderCard(kind, id, requestedVersion, locale, theme);
  }
}
