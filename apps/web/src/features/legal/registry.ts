import type { LegalDocument, LegalDocumentId, LegalPath } from "./types";
import { cookiesDocument } from "./documents/cookies";
import { kvkkDocument } from "./documents/kvkk";
import { privacyDocument } from "./documents/privacy";
import { termsDocument } from "./documents/terms";

export const LEGAL_DOCUMENTS: readonly LegalDocument[] = [
  privacyDocument,
  kvkkDocument,
  termsDocument,
  cookiesDocument,
];

export const LEGAL_DOCUMENTS_BY_ID: Record<LegalDocumentId, LegalDocument> = {
  privacy: privacyDocument,
  kvkk: kvkkDocument,
  terms: termsDocument,
  cookies: cookiesDocument,
};

export const getLegalDocument = (id: LegalDocumentId): LegalDocument => LEGAL_DOCUMENTS_BY_ID[id];

export const LEGAL_PATHS: readonly LegalPath[] = LEGAL_DOCUMENTS.map((document) => document.path);
