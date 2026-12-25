import { Navigate, createFileRoute } from "@tanstack/react-router";
import { translate } from "@/features/locale/i18n";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/legal/")({
  head: () => ({
    meta: [
      { title: translate("legal.head.title") },
      { name: "description", content: translate("legal.head.description") },
    ],
  }),
  component: LegalIndexPage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="legal.routeError.title" />,
});

function LegalIndexPage() {
  return <Navigate to="/legal/privacy" replace />;
}
