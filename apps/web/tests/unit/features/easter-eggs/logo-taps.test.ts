import { describe, expect, it } from "vitest";
import {
  LOGO_SPIN_TAPS,
  LOGO_UNLOCK_TAPS,
  LOGO_TAP_WINDOW_MS,
  stepLogoTaps,
  type LogoTapState,
} from "@/features/easter-eggs/logo-taps";

const tap = (state: LogoTapState, now: number) => stepLogoTaps(state, now);

describe("stepLogoTaps", () => {
  it("spins on the fifth quick tap and unlocks on the tenth", () => {
    let state: LogoTapState = { count: 0, lastTapAt: 0 };
    const spins: number[] = [];
    let unlocked = false;

    for (let index = 1; index <= LOGO_UNLOCK_TAPS; index += 1) {
      const result = tap(state, 1000 + index * 50);
      state = result.state;
      if (result.spin) spins.push(index);
      if (result.unlock) unlocked = true;
    }

    expect(spins).toEqual([LOGO_SPIN_TAPS]);
    expect(unlocked).toBe(true);
    expect(state.count).toBe(0);
  });

  it("restarts the count when taps are spaced apart", () => {
    const first = tap({ count: 0, lastTapAt: 0 }, 1000);
    expect(first.state.count).toBe(1);

    const late = tap(first.state, 1000 + LOGO_TAP_WINDOW_MS + 1);
    expect(late.state.count).toBe(1);
    expect(late.spin).toBe(false);
    expect(late.unlock).toBe(false);
  });
});
