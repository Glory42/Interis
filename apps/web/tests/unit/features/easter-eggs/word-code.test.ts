import { describe, expect, it } from "vitest";
import { stepKonamiCode, stepWordCode } from "@/features/easter-eggs/word-code";

describe("stepWordCode", () => {
  it("matches reel from recent letters and resets the buffer", () => {
    let buffer = "";
    for (const key of ["r", "e", "e"]) {
      const step = stepWordCode(buffer, key);
      expect(step.matched).toBe(false);
      buffer = step.buffer;
    }

    const finalStep = stepWordCode(buffer, "l");
    expect(finalStep).toEqual({ buffer: "", matched: true });
  });

  it("handles capitals and letters typed before the word", () => {
    let buffer = "";
    for (const key of ["z", "R", "E", "E"]) {
      buffer = stepWordCode(buffer, key).buffer;
    }
    expect(buffer).toBe("zree");
    expect(stepWordCode(buffer, "l")).toEqual({ buffer: "", matched: true });
  });

  it("ignores non-letter keys and breaks the run on other characters", () => {
    expect(stepWordCode("re", "Shift")).toEqual({ buffer: "re", matched: false });
    expect(stepWordCode("re", " ")).toEqual({ buffer: "", matched: false });
    expect(stepWordCode("re", "e").buffer).toBe("ree");
  });
});

describe("stepKonamiCode", () => {
  const code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

  it("matches the whole code and resets after a wrong key", () => {
    let progress = 0;
    const steps = code.map((key) => {
      const step = stepKonamiCode(progress, key);
      progress = step.progress;
      return step.matched;
    });

    expect(steps.slice(0, -1).every((matched) => matched === false)).toBe(true);
    expect(steps.at(-1)).toBe(true);
    expect(progress).toBe(0);

    expect(stepKonamiCode(stepKonamiCode(0, "ArrowUp").progress, "ArrowDown").progress).toBe(0);
  });

  it("starts over when a wrong key follows the first one", () => {
    expect(stepKonamiCode(0, "ArrowUp").progress).toBe(1);
    expect(stepKonamiCode(1, "ArrowDown").progress).toBe(0);
    expect(stepKonamiCode(0, "ArrowUp").progress).toBe(1);
  });
});
