export const WORD_CODE = "reel";

export const KONAMI_CODE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
] as const;

const WORD_BUFFER_LIMIT = 24;

export type WordCodeStep = {
  buffer: string;
  matched: boolean;
};

// Feeds a printable key into the rolling letter buffer; only "reel" ends a roll.
export const stepWordCode = (buffer: string, key: string): WordCodeStep => {
  if (key.length !== 1) {
    return { buffer, matched: false };
  }

  if (!/[a-z]/i.test(key)) {
    return { buffer: "", matched: false };
  }

  const next = `${buffer}${key.toLowerCase()}`.slice(-WORD_BUFFER_LIMIT);
  if (next.endsWith(WORD_CODE)) {
    return { buffer: "", matched: true };
  }

  return { buffer: next, matched: false };
};

export type KonamiStep = {
  progress: number;
  matched: boolean;
};

export const stepKonamiCode = (progress: number, key: string): KonamiStep => {
  const normalized = key.length === 1 ? key.toLowerCase() : key;
  const expected = KONAMI_CODE[progress];

  if (normalized === expected) {
    const next = progress + 1;
    return next === KONAMI_CODE.length
      ? { progress: 0, matched: true }
      : { progress: next, matched: false };
  }

  return { progress: normalized === KONAMI_CODE[0] ? 1 : 0, matched: false };
};
