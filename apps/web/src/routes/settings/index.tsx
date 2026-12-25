import { Navigate, createFileRoute } from "@tanstack/react-router";
import { translate } from "@/features/locale/i18n";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/settings/")({
  head: () => ({
    meta: [
      { title: translate("settings.head.title") },
      { name: "description", content: translate("settings.head.description") },
    ],
  }),
  component: SettingsIndexPage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.settings" />,
});

// Settings now uses the same tab layout on every screen size; /settings opens Profile.
function SettingsIndexPage() {
  return <Navigate to="/settings/profile" replace />;
}
