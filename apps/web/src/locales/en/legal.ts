export const enLegal = {
  head: {
    title: "Legal · Interis",
    description:
      "Privacy Policy, Terms of Service, Cookie Policy and KVKK disclosures for Interis.",
  },
  routeError: {
    title: "Legal document unavailable",
  },
  index: {
    title: "Legal documents",
    description:
      "Published Privacy Policy, Terms of Service, Cookie Policy and KVKK disclosures in English and Turkish.",
    englishHeading: "English documents",
    turkishHeading: "Türkçe belgeler",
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
