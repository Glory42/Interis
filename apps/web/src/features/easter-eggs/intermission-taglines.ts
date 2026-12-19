export const INTERMISSION_TAGLINES = [
  "Stretch your legs. Back in two minutes.",
  "Ice cream in the lobby.",
  "The projector is still warm.",
  "Take a breath — the second act is coming.",
] as const;

export const pickIntermissionTagline = (random: number = Math.random()): string =>
  INTERMISSION_TAGLINES[
    Math.min(INTERMISSION_TAGLINES.length - 1, Math.floor(random * INTERMISSION_TAGLINES.length))
  ] ?? INTERMISSION_TAGLINES[0];
