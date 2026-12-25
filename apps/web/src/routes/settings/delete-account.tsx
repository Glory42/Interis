import { createFileRoute } from "@tanstack/react-router";
import { translate } from "@/features/locale/i18n";
import { SettingsDangerZone } from "@/features/settings/components/sections/SettingsDangerZone";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/settings/delete-account")({
  head: () => ({
    meta: [
      { title: translate("settings.head.deleteAccount.title") },
      { name: "description", content: translate("settings.head.deleteAccount.description") },
    ],
  }),
  component: SettingsDangerZone,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.settings" />,
});
