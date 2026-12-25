import { createFileRoute } from "@tanstack/react-router";
import { translate } from "@/features/locale/i18n";
import { SettingsAuthSection } from "@/features/settings/components/sections/SettingsAuthSection";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/settings/auth")({
  head: () => ({
    meta: [
      { title: translate("settings.head.auth.title") },
      { name: "description", content: translate("settings.head.auth.description") },
    ],
  }),
  component: SettingsAuthPage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.settings" />,
});

function SettingsAuthPage() {
  return <SettingsAuthSection />;
}
