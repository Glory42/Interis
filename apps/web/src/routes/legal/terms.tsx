import { createFileRoute } from "@tanstack/react-router";
import { LegalDocumentPage } from "@/features/legal/components/LegalDocumentPage";
import { legalPageHead } from "@/features/legal/head";
import { getLegalDocument } from "@/features/legal/registry";

const document = getLegalDocument("terms");

export const Route = createFileRoute("/legal/terms")({
  head: () => legalPageHead(document),
  component: TermsPage,
});

function TermsPage() {
  return <LegalDocumentPage document={document} />;
}
