import { afterEach, describe, expect, it, vi } from "vitest";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const makeRoot = () => {
  const root = document.createElement("div");
  root.id = "root";
  const animate = vi.fn(() => ({ finished: Promise.resolve() }));
  Object.defineProperty(root, "animate", { value: animate });
  document.body.appendChild(root);
  return { root, animate };
};

const stubReducedMotion = (matches: boolean) => {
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

afterEach(() => {
  document.getElementById("root")?.remove();
  vi.unstubAllGlobals();
  setActiveLocale("en", { persist: false });
});

describe("locale switch transition", () => {
  it("fades the app shell when the language changes, not on a same-locale call", () => {
    stubReducedMotion(false);
    const { animate } = makeRoot();

    setActiveLocale("tr", { persist: false });
    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate).toHaveBeenCalledWith(
      [{ opacity: 0.55 }, { opacity: 1 }],
      expect.objectContaining({ duration: 260 }),
    );

    setActiveLocale("tr", { persist: false });
    expect(animate).toHaveBeenCalledTimes(1);
  });

  it("skips the fade for reduced motion", () => {
    stubReducedMotion(true);
    const { animate } = makeRoot();

    setActiveLocale("tr", { persist: false });
    expect(animate).not.toHaveBeenCalled();
  });
});
