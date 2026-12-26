import { createFileRoute } from "@tanstack/react-router";
import { DataTransferPage } from "@/features/data-transfer/pages/DataTransferPage";
import { translate } from "@/features/locale/i18n";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/settings/data")({
  head: () => ({
    meta: [
      { title: translate("settings.head.data.title") },
      { name: "description", content: translate("settings.head.data.description") },
    ],
  }),
  component: DataTransferPage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.settings" />,
});
