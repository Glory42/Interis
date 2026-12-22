import type { LegalDocument } from "./types";

export const legalPageHead = (document: LegalDocument) => ({
  meta: [
    { title: `${document.title} · Interis` },
    { name: "description", content: document.description },
    { property: "og:type", content: "website" },
    { property: "og:title", content: `${document.title} · Interis` },
    { property: "og:description", content: document.description },
  ],
});
