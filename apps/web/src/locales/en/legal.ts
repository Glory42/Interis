export const enLegal = {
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
