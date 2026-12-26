export const enThemes = {
  descriptions: {
    rosePine: "The real Rosé Pine palette: iris for actions, rose for films, foam for TV.",
    nullLog: "Pure-black AMOLED terminal: green phosphor for actions, amber for films, cyan for TV.",
    nitrate:
      "Old nitrate film stock: brown-black celluloid, amber projector light, red-orange for films and verdigris for TV.",
    thisIsCinema:
      "Silver-screen noir: ink black, warm ivory and film-strip greys, with one red accent for likes.",
    redRoom:
      "The secret holiday print: velvet crimson, candy red and pine green, with snow in the air and fairy lights on every slate.",
  },
} as const;

export type EnThemes = typeof enThemes;
