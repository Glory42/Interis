import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createDeferred } from "../../../support/async/deferred";
import { applyAndPersistTheme, applyThemeToDom } from "@/features/theme/theme-runtime";
import { SECRET_THEME_ID } from "@/features/theme/secret-theme";

beforeAll(() => {
  const source = readFileSync(resolve(__dirname, "../../../../public/theme-registry.js"), "utf8");
  new Function("window", source)(window);
});

const fakeReducedMotion = (matches: boolean) => {
  vi.stubGlobal("matchMedia", () => ({
    matches,
    media: "(prefers-reduced-motion: reduce)",
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }));
};

const installViewTransition = () => {
  const finished = createDeferred<void>();
  let calls = 0;

  Object.defineProperty(document, "startViewTransition", {
    configurable: true,
    writable: true,
    value: (callback: (() => void) | { update?: () => void }) => {
      calls += 1;
      if (typeof callback === "function") {
        callback();
      } else {
        callback.update?.();
      }
      return { finished: finished.promise };
    },
  });

  return {
    finished,
    getCalls: () => calls,
  };
};

const clearTransitionState = () => {
  Reflect.deleteProperty(document, "startViewTransition");
  document.documentElement.removeAttribute("data-theme-transition");
};

afterEach(() => {
  clearTransitionState();
  vi.unstubAllGlobals();
});

describe("theme switch transitions", () => {
  it("marks the html element with the target theme while the transition runs", async () => {
    fakeReducedMotion(false);
    applyThemeToDom("rose-pine");
    const transition = installViewTransition();

    applyAndPersistTheme("nitrate");

    const html = document.documentElement;
    expect(transition.getCalls()).toBe(1);
    expect(html.dataset.themeId).toBe("nitrate");
    expect(html.dataset.themeTransition).toBe("nitrate");
    expect(window.localStorage.getItem("tic-theme-id")).toBe("nitrate");

    transition.finished.resolve();
    await Promise.resolve();

    expect(html.hasAttribute("data-theme-transition")).toBe(false);
    expect(html.dataset.themeId).toBe("nitrate");
  });

  it("uses the Red Room transition when switching to the secret theme", () => {
    fakeReducedMotion(false);
    applyThemeToDom("rose-pine");
    const transition = installViewTransition();

    expect(applyAndPersistTheme(SECRET_THEME_ID)).toBe(SECRET_THEME_ID);
    expect(transition.getCalls()).toBe(1);
    expect(document.documentElement.dataset.themeTransition).toBe(SECRET_THEME_ID);
    transition.finished.resolve();
  });

  it("skips the transition when the theme is unchanged, disabled, or reduced motion is requested", () => {
    fakeReducedMotion(false);
    applyThemeToDom("rose-pine");
    const transition = installViewTransition();

    applyAndPersistTheme("rose-pine");
    expect(transition.getCalls()).toBe(0);

    applyAndPersistTheme("nitrate", { animate: false });
    expect(transition.getCalls()).toBe(0);
    expect(document.documentElement.hasAttribute("data-theme-transition")).toBe(false);

    fakeReducedMotion(true);
    applyAndPersistTheme("null-log");
    expect(transition.getCalls()).toBe(0);
    expect(document.documentElement.dataset.themeId).toBe("null-log");
  });
});
