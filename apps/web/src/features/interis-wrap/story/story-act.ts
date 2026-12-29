import type { StorySlideKind } from "./story.types";

// Each slide kind maps to a story act that sets the soundtrack energy level;
// the persona theme supplies its own chords, groove and melody.
export type StoryAct = "open" | "volume" | "titles" | "one" | "texture" | "verdict" | "end";

const ACTS: Record<StorySlideKind, StoryAct> = {
  cover: "open",
  empty: "open",
  volume: "volume",
  "ranked-titles": "titles",
  spotlight: "one",
  genre: "texture",
  director: "texture",
  "time-machine": "texture",
  rhythm: "texture",
  taste: "texture",
  words: "texture",
  persona: "verdict",
  end: "end",
};

export const storyActFor = (kind: StorySlideKind): StoryAct => ACTS[kind];

// Energy of each beat: intro pad only, gentle groove, full band, then the
// celebratory verdict/end sections with bells and brighter drums.
export const storyActLevel: Record<StoryAct, 0 | 1 | 2 | 3> = {
  open: 0,
  volume: 1,
  titles: 1,
  one: 2,
  texture: 2,
  verdict: 3,
  end: 3,
};
