import { createFileRoute } from "@tanstack/react-router";
import { LegalDocumentPage } from "@/features/legal/components/LegalDocumentPage";
import { legalPageHead } from "@/features/legal/head";
import { getLegalDocument } from "@/features/legal/registry";

const document = getLegalDocument("privacy");

export const Route = createFileRoute("/legal/privacy")({
  head: () => legalPageHead(document),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <LegalDocumentPage document={document} />;
}
