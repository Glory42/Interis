import { Navigate, createFileRoute } from "@tanstack/react-router";
import { translate } from "@/features/locale/i18n";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/settings/genres")({
  head: () => ({
    meta: [
      { title: translate("settings.head.genres.title") },
      { name: "description", content: translate("settings.head.genres.description") },
    ],
  }),
  component: SettingsGenresPage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.settings" />,
});

// Genres lives inside the combined Profile tab now; keep old links working.
function SettingsGenresPage() {
  return <Navigate to="/settings/profile" hash="genres" replace />;
}
