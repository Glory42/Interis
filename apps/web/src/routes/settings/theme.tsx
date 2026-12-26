import { createFileRoute } from "@tanstack/react-router";
import { translate } from "@/features/locale/i18n";
import { SettingsThemeSection } from "@/features/settings/components/sections/SettingsThemeSection";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/settings/theme")({
  head: () => ({
    meta: [
      { title: translate("settings.head.theme.title") },
      { name: "description", content: translate("settings.head.theme.description") },
    ],
  }),
  component: SettingsThemePage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.settings" />,
});

function SettingsThemePage() {
  return <SettingsThemeSection />;
}
