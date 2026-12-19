import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { act, render, waitFor } from "@testing-library/react";
import { useThemeFavicon } from "@/features/theme/useThemeFavicon";

// Loads the same registry script index.html runs before React.
beforeAll(() => {
  const source = readFileSync(resolve(__dirname, "../../../../public/theme-registry.js"), "utf8");
  new Function("window", source)(window);
});

const FaviconSyncProbe = () => {
  useThemeFavicon();
  return null;
};

let iconLink: HTMLLinkElement | null = null;

const createIconLink = (): HTMLLinkElement => {
  const link = document.createElement("link");
  link.rel = "icon";
  link.type = "image/svg+xml";
  link.href = "/favicons/rose-pine.svg";
  document.head.appendChild(link);
  return link;
};

afterEach(() => {
  iconLink?.remove();
  iconLink = null;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("useThemeFavicon", () => {
  it("switches the tab icon with the active theme", async () => {
    iconLink = createIconLink();

    render(<FaviconSyncProbe />);
    expect(iconLink.getAttribute("href")).toBe("/favicons/rose-pine.svg");

    act(() => {
      document.documentElement.dataset.themeId = "this-is-cinema";
    });
    await waitFor(() => expect(iconLink?.getAttribute("href")).toBe("/favicons/this-is-cinema.svg"));

    act(() => {
      document.documentElement.dataset.themeId = "nitrate";
    });
    await waitFor(() => expect(iconLink?.getAttribute("href")).toBe("/favicons/nitrate.svg"));
  });

  it("does not build glitch frames when reduced motion is requested", () => {
    iconLink = createIconLink();
    document.documentElement.dataset.themeId = "null-log";
    const matchMedia = vi.fn().mockReturnValue({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    });
    vi.stubGlobal("matchMedia", matchMedia);

    render(<FaviconSyncProbe />);

    expect(iconLink.getAttribute("href")).toBe("/favicons/null-log.svg");
    expect(matchMedia).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
  });
});
