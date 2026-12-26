import { createFileRoute } from "@tanstack/react-router";
import { translate } from "@/features/locale/i18n";
import { SettingsNotificationsSection } from "@/features/settings/components/sections/SettingsNotificationsSection";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/settings/notifications")({
  head: () => ({
    meta: [
      { title: translate("settings.head.notifications.title") },
      { name: "description", content: translate("settings.head.notifications.description") },
    ],
  }),
  component: SettingsNotificationsPage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.settings" />,
});

function SettingsNotificationsPage() {
  return <SettingsNotificationsSection />;
}
