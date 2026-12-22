import { cookiesDocument } from "./documents/cookies";
import { kvkkDocument } from "./documents/kvkk";
import { privacyDocument } from "./documents/privacy";
import { termsDocument } from "./documents/terms";
import {
  LEGAL_DOCUMENT_IDS,
  type LegalDocument,
  type LegalDocumentContent,
  type LegalDocumentId,
  type LegalDocumentLink,
} from "./types";

// One record keyed by document id: the ordered list, lookup, paths and link
// descriptors below all derive from this catalog.
const LEGAL_DOCUMENT_CONTENT = {
  privacy: privacyDocument,
  kvkk: kvkkDocument,
  terms: termsDocument,
  cookies: cookiesDocument,
} satisfies Record<LegalDocumentId, LegalDocumentContent>;

const toDocument = (id: LegalDocumentId): LegalDocument => ({
  id,
  path: `/legal/${id}`,
  ...LEGAL_DOCUMENT_CONTENT[id],
});

export const LEGAL_DOCUMENTS_BY_ID = {
  privacy: toDocument("privacy"),
  kvkk: toDocument("kvkk"),
  terms: toDocument("terms"),
  cookies: toDocument("cookies"),
} satisfies Record<LegalDocumentId, LegalDocument>;

export const getLegalDocument = (id: LegalDocumentId): LegalDocument =>
  LEGAL_DOCUMENTS_BY_ID[id];

export const LEGAL_DOCUMENTS: readonly LegalDocument[] =
  LEGAL_DOCUMENT_IDS.map(getLegalDocument);

const LEGAL_FOOTER_ORDER: readonly LegalDocumentId[] = [
  "privacy",
  "terms",
  "cookies",
  "kvkk",
];

const toLink = (document: LegalDocument): LegalDocumentLink => ({
  id: document.id,
  path: document.path,
  label: document.label,
  title: document.title,
});

export const LEGAL_FOOTER_LINKS: readonly LegalDocumentLink[] =
  LEGAL_FOOTER_ORDER.map((id) => toLink(getLegalDocument(id)));
