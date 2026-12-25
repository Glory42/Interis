export type TmdbFetchHandler = (url: URL) => Response | Promise<Response>;

const toUrl = (input: string | URL | Request): URL =>
  new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);

// Intercepts only TMDB requests; local test-server requests keep using real fetch.
export const installTmdbFetchMock = (handler: TmdbFetchHandler) => {
  const originalFetch = globalThis.fetch;
  const calls: string[] = [];
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = toUrl(input);
    if (url.hostname === "api.themoviedb.org") {
      calls.push(url.toString());
      return handler(url);
    }
    return originalFetch(input, init);
  }) as typeof fetch;

  return {
    calls,
    restore: () => {
      globalThis.fetch = originalFetch;
    },
  };
};
