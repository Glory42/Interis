import { DEFAULT_THEME_ID, type ThemeId } from "./ids";
import { THEME_TOKENS } from "./tokens";

export type WrapCardPalette = {
  bg: string;
  fg: string;
  muted: string;
  accent: string;
  accent2: string;
};

export const themeCardPalette = (themeId: ThemeId): WrapCardPalette => {
  const tokens = THEME_TOKENS[themeId];
  const token = (key: string) => tokens?.[key] ?? "transparent";
  return {
    bg: token("bg"),
    fg: token("fg"),
    muted: token("muted-foreground"),
    accent: token("primary"),
    accent2: token("accent"),
  };
};

const DEFAULT_WRAP_CARD_PALETTE = themeCardPalette(DEFAULT_THEME_ID);

// Persona-coloured story card palettes ("wrap" card theme). Shared by the API
// renderer and the web share-theme picker so swatches always match the card.
const WRAP_CARD_PERSONA_PALETTES: Record<string, WrapCardPalette> = {
  explorer: { bg: "#05262b", fg: "#effaf8", muted: "#a1c4c1", accent: "#79e3ea", accent2: "#ffd166" },
  "time-traveller": { bg: "#261407", fg: "#fff3dd", muted: "#c9aa87", accent: "#f2b24c", accent2: "#ff8b6b" },
  completionist: { bg: "#17123a", fg: "#f3efff", muted: "#b7aad8", accent: "#b69cff", accent2: "#ffd166" },
  rewatcher: { bg: "#2a1015", fg: "#fff0f1", muted: "#caa2a6", accent: "#ff9da5", accent2: "#ffd166" },
  marathoner: { bg: "#062846", fg: "#f0f8ff", muted: "#9bb9d3", accent: "#55d6e6", accent2: "#ff8a5c" },
  curator: { bg: "#27104f", fg: "#faf5ff", muted: "#bba7d9", accent: "#dcc4ff", accent2: "#8fe2ea" },
  critic: { bg: "#0b281e", fg: "#f0fff8", muted: "#9ebcaf", accent: "#7cf3c2", accent2: "#ffd166" },
  romantic: { bg: "#351022", fg: "#fff2f6", muted: "#d0a7b7", accent: "#ffc1d1", accent2: "#ffe0a3" },
  devotee: { bg: "#360e13", fg: "#fff3ea", muted: "#cba99f", accent: "#ffbd8e", accent2: "#f2b24c" },
  default: DEFAULT_WRAP_CARD_PALETTE,
};

export const wrapCardPaletteForPersona = (personaId?: string | null): WrapCardPalette => {
  const palette =
    personaId && Object.hasOwn(WRAP_CARD_PERSONA_PALETTES, personaId)
      ? WRAP_CARD_PERSONA_PALETTES[personaId]
      : undefined;
  return palette ?? DEFAULT_WRAP_CARD_PALETTE;
};
