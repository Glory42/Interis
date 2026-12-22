import { createFileRoute } from "@tanstack/react-router";
import { LegalDocumentPage } from "@/features/legal/components/LegalDocumentPage";
import { legalPageHead } from "@/features/legal/head";
import { getLegalDocument } from "@/features/legal/registry";

const document = getLegalDocument("kvkk");

export const Route = createFileRoute("/legal/kvkk")({
  head: () => legalPageHead(document),
  component: KvkkPage,
});

function KvkkPage() {
  return <LegalDocumentPage document={document} />;
}
