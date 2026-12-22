export type LegalDocumentId = "privacy" | "kvkk" | "terms" | "cookies";

export type LegalPath = "/legal/privacy" | "/legal/kvkk" | "/legal/terms" | "/legal/cookies";

export type LegalLanguage = "en" | "tr";

export type LegalSection = {
  id: string;
  heading: string;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
};

export type LegalRelatedDocument = {
  id: LegalDocumentId;
  note: string;
};

export type LegalDocument = {
  id: LegalDocumentId;
  path: LegalPath;
  language: LegalLanguage;
  label: string;
  title: string;
  description: string;
  version: string;
  effectiveDate: string;
  intro: readonly string[];
  sections: readonly LegalSection[];
  related: readonly LegalRelatedDocument[];
};
