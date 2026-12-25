import type { WidenStrings } from "../types";
import type { enWatchProviders } from "../en/watchProviders";

export const trWatchProviders = {
  heading: "Nerede izlenir",
  regionAria: "Bölge: {{region}}",
  groups: {
    stream: "İzle",
    rent: "Kirala",
    buy: "Satın al",
  },
  providerAria: "{{provider}} üzerinden {{group}}",
  dataBy: "Veri kaynağı",
  justWatch: "JustWatch",
} as const satisfies WidenStrings<typeof enWatchProviders>;
