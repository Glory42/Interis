import { createFileRoute } from "@tanstack/react-router";
import { translate } from "@/features/locale/i18n";
import { SettingsProfilePage } from "@/features/settings/pages/SettingsProfilePage";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/settings/profile")({
  head: () => ({
    meta: [
      { title: translate("settings.head.profile.title") },
      { name: "description", content: translate("settings.head.profile.description") },
    ],
  }),
  component: SettingsProfilePage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.settings" />,
});
