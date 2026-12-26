// Single source of truth for the operator details shown in every legal document.
// Keep docs/legal/compliance-register.md in sync when this changes. English
// documents use the top-level descriptors; Turkish documents use the `tr` pair
// so no English controller prose is injected into published Turkish copy.
export const LEGAL_CONTROLLER = {
  name: "Görkem Karyol",
  capacity: "an individual developer operating Interis",
  email: "me@gorkemkaryol.dev",
  site: "interis.gorkemkaryol.dev",
  jurisdiction: "Republic of Türkiye",
  tr: {
    capacity: "gerçek kişi, Interis geliştiricisi ve işletmecisi",
    jurisdiction: "Türkiye Cumhuriyeti",
  },
} as const;
