import { createFileRoute } from "@tanstack/react-router";
import { translate } from "@/features/locale/i18n";
import { SettingsBlockedSection } from "@/features/settings/components/sections/SettingsBlockedSection";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/settings/blocked")({
  head: () => ({
    meta: [
      { title: translate("settings.head.blocked.title") },
      { name: "description", content: translate("settings.head.blocked.description") },
    ],
  }),
  component: SettingsBlockedPage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.settings" />,
});

function SettingsBlockedPage() {
  return <SettingsBlockedSection />;
}
