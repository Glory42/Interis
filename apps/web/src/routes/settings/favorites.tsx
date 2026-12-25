import { Navigate, createFileRoute } from "@tanstack/react-router";
import { translate } from "@/features/locale/i18n";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/settings/favorites")({
  head: () => ({
    meta: [
      { title: translate("settings.head.favorites.title") },
      { name: "description", content: translate("settings.head.favorites.description") },
    ],
  }),
  component: SettingsFavoritesPage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.settings" />,
});

// Top 4 lives inside the combined Profile tab now; keep old links working.
function SettingsFavoritesPage() {
  return <Navigate to="/settings/profile" hash="top-4" replace />;
}
