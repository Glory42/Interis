import type { InterisWrapPersonaId } from "@interis/contracts";

export type WrapMusicThemeId = "default" | InterisWrapPersonaId;

export type WrapMusicGrooveId =
  | "four"
  | "tropical"
  | "retro"
  | "brush"
  | "march"
  | "bounce"
  | "cinema"
  | "soft"
  | "sparkle";

export type WrapMusicTheme = {
  id: WrapMusicThemeId;
  bpm: number;
  /** MIDI root note for the scale and chords. */
  root: number;
  scale: readonly number[];
  /** One chord-root scale degree per bar (loops over the list). */
  progression: readonly number[];
  /** Eighth-note melody, one scale degree per slot; null is a rest. */
  melody: readonly (number | null)[];
  /** Chord-tone scale offsets for the eighth-note arpeggio. */
  arp: readonly number[];
  /** Eighth-note bass roots as semitone offsets from the chord root; null is a rest. */
  bass: readonly (number | null)[];
  groove: WrapMusicGrooveId;
  padWave: OscillatorType;
  pluckWave: OscillatorType;
  leadWave: OscillatorType;
  bassWave: OscillatorType;
  padCutoff: number;
  seventh: boolean;
};

export type WrapGroove = {
  kick: string;
  clap: string;
  hat: string;
};

const MAJOR = [0, 2, 4, 5, 7, 9, 11] as const;
const DORIAN = [0, 2, 3, 5, 7, 9, 10] as const;
const MIXOLYDIAN = [0, 2, 4, 5, 7, 9, 10] as const;

// One-bar 16th-note patterns. x is a hit, . is a rest.
export const WRAP_GROOVES: Record<WrapMusicGrooveId, WrapGroove> = {
  four: {
    kick: "x...x...x...x...",
    clap: "....x.......x...",
    hat: "..x...x...x...x.",
  },
  tropical: {
    kick: "x.......x.x.....",
    clap: "....x.......x...",
    hat: "..x.x...x.x.x.x.",
  },
  retro: {
    kick: "x...x...x...x...",
    clap: "....x.......x...",
    hat: "x.x.x.x.x.x.x.x.",
  },
  brush: {
    kick: "x.......x.......",
    clap: "................",
    hat: "..x...x...x...x.",
  },
  march: {
    kick: "x..x..x...x..x..",
    clap: "....x.......x...",
    hat: "x.x.x.x.x.x.x.x.",
  },
  bounce: {
    kick: "x.....x.x.......",
    clap: "....x.......x...",
    hat: "x..x..x...x..x..",
  },
  cinema: {
    kick: "x.......x.......",
    clap: "............x...",
    hat: "..x...x...x...x.",
  },
  soft: {
    kick: "x...............",
    clap: "................",
    hat: "x...x...x...x...",
  },
  sparkle: {
    kick: "x...x...x...x...",
    clap: "....x.......x...",
    hat: "..x.x.x...x.x.x.",
  },
};

export const WRAP_MUSIC_THEMES: Record<WrapMusicThemeId, WrapMusicTheme> = {
  default: {
    id: "default",
    bpm: 108,
    root: 60,
    scale: MAJOR,
    progression: [0, 4, 5, 3],
    melody: [0, 2, 4, 5, 7, 5, 4, 2, 0, 2, 4, 7, 9, 7, 5, 4],
    arp: [0, 2, 4, 2, 0, 2, 4, 2],
    bass: [0, null, 0, 7, null, 0, 7, null],
    groove: "four",
    padWave: "sawtooth",
    pluckWave: "triangle",
    leadWave: "triangle",
    bassWave: "triangle",
    padCutoff: 1500,
    seventh: false,
  },
  explorer: {
    id: "explorer",
    bpm: 112,
    root: 62,
    scale: MIXOLYDIAN,
    progression: [0, 4, 5, 3],
    melody: [4, 5, 7, 9, 7, 5, 4, null, 2, 4, 5, 7, 9, 11, 9, 7],
    arp: [0, 2, 4, 2, 0, 2, 4, 7],
    bass: [0, null, 7, 0, null, 7, null, 12],
    groove: "tropical",
    padWave: "triangle",
    pluckWave: "sine",
    leadWave: "triangle",
    bassWave: "triangle",
    padCutoff: 1700,
    seventh: false,
  },
  "time-traveller": {
    id: "time-traveller",
    bpm: 84,
    root: 60,
    scale: DORIAN,
    progression: [0, 3, 6, 3],
    melody: [4, null, 3, 5, 4, 2, null, 0, 4, null, 5, 7, 5, 4, 3, null],
    arp: [0, 2, 4, 2, 0, 2, 4, 2],
    bass: [0, null, null, 7, null, 0, null, null],
    groove: "retro",
    padWave: "sawtooth",
    pluckWave: "triangle",
    leadWave: "sawtooth",
    bassWave: "triangle",
    padCutoff: 1100,
    seventh: true,
  },
  completionist: {
    id: "completionist",
    bpm: 116,
    root: 60,
    scale: MAJOR,
    progression: [0, 3, 4, 0],
    melody: [0, 2, 4, 5, 7, 5, 4, 2, 0, 2, 4, 7, 9, 7, 5, 4],
    arp: [0, 2, 4, 2, 0, 4, 2, 4],
    bass: [0, 0, 7, 0, 0, 7, 0, 7],
    groove: "march",
    padWave: "triangle",
    pluckWave: "square",
    leadWave: "triangle",
    bassWave: "triangle",
    padCutoff: 1800,
    seventh: false,
  },
  rewatcher: {
    id: "rewatcher",
    bpm: 88,
    root: 65,
    scale: MAJOR,
    progression: [0, 3, 0, 4],
    melody: [4, 4, 5, 4, 2, 4, 5, null, 4, 4, 7, 5, 4, 2, 0, null],
    arp: [0, 2, 4, 2, 0, 2, 4, 2],
    bass: [0, null, null, 7, null, null, 7, null],
    groove: "brush",
    padWave: "triangle",
    pluckWave: "sine",
    leadWave: "triangle",
    bassWave: "sine",
    padCutoff: 1200,
    seventh: true,
  },
  marathoner: {
    id: "marathoner",
    bpm: 124,
    root: 57,
    scale: MAJOR,
    progression: [0, 4, 5, 3],
    melody: [0, 4, 5, 7, 9, 7, 5, 4, 0, 4, 5, 7, 9, 11, 9, 7],
    arp: [0, 2, 4, 2, 0, 2, 4, 2],
    bass: [0, 0, 7, 0, 0, 7, 0, 7],
    groove: "sparkle",
    padWave: "sawtooth",
    pluckWave: "triangle",
    leadWave: "square",
    bassWave: "square",
    padCutoff: 1400,
    seventh: false,
  },
  curator: {
    id: "curator",
    bpm: 96,
    root: 64,
    scale: MAJOR,
    progression: [0, 5, 3, 4],
    melody: [5, null, 4, 2, 0, 2, 4, null, 5, null, 7, 5, 4, 2, 0, null],
    arp: [0, 2, 4, 2, 0, 2, 4, 2],
    bass: [0, null, 7, null, 0, null, 7, null],
    groove: "cinema",
    padWave: "triangle",
    pluckWave: "sine",
    leadWave: "sine",
    bassWave: "sine",
    padCutoff: 1600,
    seventh: true,
  },
  critic: {
    id: "critic",
    bpm: 102,
    root: 58,
    scale: MAJOR,
    progression: [0, 3, 5, 4],
    melody: [2, 4, 5, 4, 7, null, 5, 4, 2, 4, 5, 7, 9, 7, 5, 4],
    arp: [0, 2, 4, 6, 2, 4, 6, 4],
    bass: [0, null, 7, null, 12, null, 7, null],
    groove: "bounce",
    padWave: "triangle",
    pluckWave: "triangle",
    leadWave: "triangle",
    bassWave: "triangle",
    padCutoff: 1300,
    seventh: true,
  },
  romantic: {
    id: "romantic",
    bpm: 82,
    root: 63,
    scale: MAJOR,
    progression: [0, 5, 3, 4],
    melody: [4, 7, 9, 7, 5, 4, 2, 4, 7, 9, 11, 9, 7, 5, 4, null],
    arp: [0, 2, 4, 2, 0, 2, 4, 2],
    bass: [0, null, null, 7, null, null, 0, null],
    groove: "soft",
    padWave: "triangle",
    pluckWave: "sine",
    leadWave: "sine",
    bassWave: "sine",
    padCutoff: 1500,
    seventh: true,
  },
  devotee: {
    id: "devotee",
    bpm: 94,
    root: 67,
    scale: MAJOR,
    progression: [0, 4, 5, 3],
    melody: [4, 5, 7, 4, 5, 7, 9, 7, 4, 5, 7, 11, 9, 7, 5, null],
    arp: [0, 2, 4, 2, 0, 2, 4, 2],
    bass: [0, null, 7, null, 0, null, 7, 12],
    groove: "four",
    padWave: "sawtooth",
    pluckWave: "triangle",
    leadWave: "triangle",
    bassWave: "triangle",
    padCutoff: 1500,
    seventh: true,
  },
};

export const resolveWrapMusicTheme = (
  personaId: string | null | undefined,
): WrapMusicTheme => {
  const theme =
    personaId && Object.hasOwn(WRAP_MUSIC_THEMES, personaId)
      ? WRAP_MUSIC_THEMES[personaId as WrapMusicThemeId]
      : undefined;
  return theme ?? WRAP_MUSIC_THEMES.default;
};

export const wrapScaleMidi = (theme: WrapMusicTheme, degree: number): number => {
  const length = theme.scale.length;
  const wrapped = ((degree % length) + length) % length;
  const octave = Math.floor(degree / length);
  const semitone = theme.scale[wrapped] ?? 0;
  return theme.root + semitone + octave * 12;
};
