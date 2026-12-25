export const enLegal = {
  head: {
    title: "Legal · Interis",
    description:
      "Privacy Policy, Terms of Service, Cookie Policy and KVKK disclosures for Interis.",
  },
  routeError: {
    title: "Legal document unavailable",
  },
  page: {
    languageEnglish: "English",
    languageTurkish: "Türkçe",
    metaLine:
      "{{language}} · Legal · Version {{version}} · Effective {{effectiveDate}}",
    contents: "Contents",
    contact: "Contact",
    related: "Related documents",
  },
} as const;

export type EnLegal = typeof enLegal;
