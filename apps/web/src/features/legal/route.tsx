import type { ErrorComponentProps } from "@tanstack/react-router";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";
import { LegalDocumentPage } from "./components/LegalDocumentPage";
import { legalPageHead } from "./head";
import { getLegalDocument } from "./registry";
import type { LegalDocumentId } from "./types";

// Shared head + page wiring for each legal document route file; each route
// file still declares its literal createFileRoute(path) call for the router.
export const legalRouteOptions = (id: LegalDocumentId) => {
  const document = getLegalDocument(id);
  return {
    head: () => legalPageHead(document),
    component: () => <LegalDocumentPage document={document} />,
    errorComponent: (props: ErrorComponentProps) => (
      <RouteErrorBoundary {...props} titleKey="legal.routeError.title" />
    ),
  };
};
