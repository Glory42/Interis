export const LOGO_SPIN_TAPS = 5;
export const LOGO_UNLOCK_TAPS = 10;
export const LOGO_TAP_WINDOW_MS = 900;

export type LogoTapState = {
  count: number;
  lastTapAt: number;
};

export type LogoTapResult = {
  state: LogoTapState;
  spin: boolean;
  unlock: boolean;
};

// Counts quick taps on the brand logo: the fifth spins the reel, the tenth unlocks the secret theme.
export const stepLogoTaps = (state: LogoTapState, now: number): LogoTapResult => {
  const withinWindow = state.count > 0 && now - state.lastTapAt <= LOGO_TAP_WINDOW_MS;
  const count = (withinWindow ? state.count : 0) + 1;

  if (count >= LOGO_UNLOCK_TAPS) {
    return { state: { count: 0, lastTapAt: 0 }, spin: false, unlock: true };
  }

  return {
    state: { count, lastTapAt: now },
    spin: count === LOGO_SPIN_TAPS,
    unlock: false,
  };
};
