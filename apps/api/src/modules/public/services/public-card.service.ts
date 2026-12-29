import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import type { ShareCardKind } from "@interis/core";
import type { ShareCard } from "../../../infrastructure/share-cards";
import {
  getShareCardDefinition,
  SHARE_CARD_CACHE_POLICY,
  type ShareCardRender,
} from "./share-card.registry";

const cache = new Map<string, ShareCardRender & { expiresAt: number }>();
const inFlight = new Map<string, Promise<ShareCardRender | null>>();

const withTimeout = <T>(promise: Promise<T>, ms: number): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Share card render timed out after ${ms}ms`)), ms);
    promise.then(resolve, reject).finally(() => clearTimeout(timer));
  });

const remember = (key: string, value: ShareCardRender) => {
  // A card missing artwork is served once and re-rendered next time.
  if (!value.card.complete) return;
  if (cache.size >= SHARE_CARD_CACHE_POLICY.maxEntries) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { ...value, expiresAt: Date.now() + SHARE_CARD_CACHE_POLICY.ttlMs });
};

export class PublicCardService {
  // Null when the content isn't public; throws when rendering fails or times out.
  static async render(
    kind: ShareCardKind,
    id: string,
    requestedVersion?: string,
    locale: Locale = DEFAULT_LOCALE,
    theme?: string,
  ): Promise<ShareCard | null> {
    const key = `${kind}:${id}:${locale}:${theme ?? "default"}`;
    const hit = cache.get(key);
    if (hit && hit.expiresAt > Date.now() && (!requestedVersion || hit.version === requestedVersion)) {
      return hit.card;
    }
    cache.delete(key);

    let pending = inFlight.get(key);
    if (!pending) {
      const render = getShareCardDefinition(kind).render(id, locale, theme);
      pending = withTimeout(render, SHARE_CARD_CACHE_POLICY.renderTimeoutMs).finally(() => inFlight.delete(key));
      inFlight.set(key, pending);
    }

    const result = await pending;
    if (!result) return null;
    remember(key, result);
    return result.card;
  }
}
