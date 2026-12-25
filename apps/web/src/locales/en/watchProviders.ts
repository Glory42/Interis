export const enWatchProviders = {
  heading: "Where to watch",
  regionAria: "Region: {{region}}",
  groups: {
    stream: "Stream",
    rent: "Rent",
    buy: "Buy",
  },
  providerAria: "{{group}} on {{provider}}",
  dataBy: "Data by",
  justWatch: "JustWatch",
} as const;

export type EnWatchProviders = typeof enWatchProviders;
