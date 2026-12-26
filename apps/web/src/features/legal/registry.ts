import { cookiesDocument } from "./documents/cookies";
import { cookiesTrDocument } from "./documents/cookies-tr";
import { kvkkDocument } from "./documents/kvkk";
import { privacyDocument } from "./documents/privacy";
import { privacyTrDocument } from "./documents/privacy-tr";
import { termsDocument } from "./documents/terms";
import { termsTrDocument } from "./documents/terms-tr";
import {
  LEGAL_DOCUMENT_IDS,
  type LegalDocument,
  type LegalDocumentContent,
  type LegalDocumentId,
  type LegalDocumentLink,
  type LegalLanguage,
} from "./types";

// One record keyed by document id: the ordered list, lookup, paths and link
// descriptors below all derive from this catalog.
const LEGAL_DOCUMENT_CONTENT = {
  privacy: privacyDocument,
  "privacy-tr": privacyTrDocument,
  kvkk: kvkkDocument,
  terms: termsDocument,
  "terms-tr": termsTrDocument,
  cookies: cookiesDocument,
  "cookies-tr": cookiesTrDocument,
} satisfies Record<LegalDocumentId, LegalDocumentContent>;

const toDocument = (id: LegalDocumentId): LegalDocument => ({
  id,
  path: `/legal/${id}`,
  ...LEGAL_DOCUMENT_CONTENT[id],
});

export const LEGAL_DOCUMENTS_BY_ID = {
  privacy: toDocument("privacy"),
  "privacy-tr": toDocument("privacy-tr"),
  kvkk: toDocument("kvkk"),
  terms: toDocument("terms"),
  "terms-tr": toDocument("terms-tr"),
  cookies: toDocument("cookies"),
  "cookies-tr": toDocument("cookies-tr"),
} satisfies Record<LegalDocumentId, LegalDocument>;

export const getLegalDocument = (id: LegalDocumentId): LegalDocument =>
  LEGAL_DOCUMENTS_BY_ID[id];

export const LEGAL_DOCUMENTS: readonly LegalDocument[] =
  LEGAL_DOCUMENT_IDS.map(getLegalDocument);

export type LegalDocumentGroup = {
  language: LegalLanguage;
  documents: readonly LegalDocument[];
};

export const LEGAL_GROUPS: readonly LegalDocumentGroup[] = [
  { language: "en", documents: LEGAL_DOCUMENTS.filter((document) => document.language === "en") },
  { language: "tr", documents: LEGAL_DOCUMENTS.filter((document) => document.language === "tr") },
];

const TRANSLATED_DOCUMENT_IDS = {
  privacy: "privacy-tr",
  terms: "terms-tr",
  cookies: "cookies-tr",
} as const satisfies Record<"privacy" | "terms" | "cookies", LegalDocumentId>;

// Chooses the published language variant for locale-aware entry points such as
// the signup consent notice; English links English docs, Turkish links Turkish.
export const getLegalDocumentForLocale = (
  id: "privacy" | "terms" | "cookies",
  locale: LegalLanguage,
): LegalDocument =>
  getLegalDocument(locale === "tr" ? TRANSLATED_DOCUMENT_IDS[id] : id);

const LEGAL_FOOTER_ORDER: readonly LegalDocumentId[] = [
  "privacy",
  "terms",
  "cookies",
  "kvkk",
  "privacy-tr",
  "terms-tr",
  "cookies-tr",
];

const toLink = (document: LegalDocument): LegalDocumentLink => ({
  id: document.id,
  path: document.path,
  label: document.label,
  title: document.title,
});

export const LEGAL_FOOTER_LINKS: readonly LegalDocumentLink[] =
  LEGAL_FOOTER_ORDER.map((id) => toLink(getLegalDocument(id)));
