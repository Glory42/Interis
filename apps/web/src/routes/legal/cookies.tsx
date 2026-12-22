import { createFileRoute } from "@tanstack/react-router";
import { LegalDocumentPage } from "@/features/legal/components/LegalDocumentPage";
import { legalPageHead } from "@/features/legal/head";
import { getLegalDocument } from "@/features/legal/registry";

const document = getLegalDocument("cookies");

export const Route = createFileRoute("/legal/cookies")({
  head: () => legalPageHead(document),
  component: CookiesPage,
});

function CookiesPage() {
  return <LegalDocumentPage document={document} />;
}
