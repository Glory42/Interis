import type { ThemeId } from "./ids";

export type ThemePreview = {
  mode: "light" | "dark";
  swatches: string[];
};

export type ThemeDefinition = {
  id: ThemeId;
  label: string;
  description?: string;
  favicon?: string;
  preview?: ThemePreview;
  // Kept out of the picker until the viewer finds it (the projection booth's secret theme).
  secret?: boolean;
};

export const THEME_REGISTRY: Record<ThemeId, ThemeDefinition> = {
  "rose-pine": {
    id: "rose-pine",
    label: "Rose Pine",
    description: "The real Rosé Pine palette: iris for actions, rose for films, foam for TV.",
    favicon: "/favicons/rose-pine.svg",
    preview: {
      mode: "dark",
      swatches: ["#191724", "#1f1d2e", "#c4a7e7", "#ebbcba"],
    },
  },
  "null-log": {
    id: "null-log",
    label: "NULL://LOG",
    description:
      "Pure-black AMOLED terminal: green phosphor for actions, amber for films, cyan for TV.",
    favicon: "/favicons/null-log.svg",
    preview: {
      mode: "dark",
      swatches: ["#000000", "#0a0a0a", "#00ff88", "#ffb000"],
    },
  },
  nitrate: {
    id: "nitrate",
    label: "Nitrate",
    description:
      "Old nitrate film stock: brown-black celluloid, amber projector light, red-orange for films and verdigris for TV.",
    favicon: "/favicons/nitrate.svg",
    preview: {
      mode: "dark",
      swatches: ["#14100c", "#1c1712", "#f2a33a", "#e2765a"],
    },
  },
  "this-is-cinema": {
    id: "this-is-cinema",
    label: "This Is Cinema",
    description:
      "Silver-screen noir: ink black, warm ivory and film-strip greys, with one red accent for likes.",
    favicon: "/favicons/this-is-cinema.svg",
    preview: {
      mode: "dark",
      swatches: ["#0d0c0b", "#161513", "#f2ede1", "#e9e2d3"],
    },
  },
  "red-room": {
    id: "red-room",
    label: "Red Room",
    description:
      "The secret holiday print: velvet crimson, candy red and pine green, with snow in the air and fairy lights on every slate.",
    favicon: "/favicons/red-room.svg",
    secret: true,
    preview: {
      mode: "dark",
      swatches: ["#3d0a10", "#4f0d15", "#ff7480", "#9fe0b3"],
    },
  },
};
