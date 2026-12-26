export const LEGAL_DOCUMENT_IDS = [
  "privacy",
  "terms",
  "cookies",
  "privacy-tr",
  "terms-tr",
  "cookies-tr",
  "kvkk",
] as const;

export type LegalDocumentId = (typeof LEGAL_DOCUMENT_IDS)[number];

export type LegalPath = `/legal/${LegalDocumentId}`;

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

export type LegalDocumentContent = Omit<LegalDocument, "id" | "path">;

export type LegalDocumentLink = Pick<LegalDocument, "id" | "path" | "label" | "title">;
