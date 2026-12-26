import { createFileRoute } from "@tanstack/react-router";
import { translate } from "@/features/locale/i18n";
import { SettingsPreferencesSection } from "@/features/settings/components/sections/SettingsPreferencesSection";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/settings/preferences")({
  head: () => ({
    meta: [
      { title: translate("settings.head.preferences.title") },
      { name: "description", content: translate("settings.head.preferences.description") },
    ],
  }),
  component: SettingsPreferencesPage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.settings" />,
});

function SettingsPreferencesPage() {
  return <SettingsPreferencesSection />;
}
