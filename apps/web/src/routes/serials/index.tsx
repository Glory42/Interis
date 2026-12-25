import { createFileRoute } from "@tanstack/react-router";
import { TvArchivePage } from "@/features/tv/components/TvArchivePage";
import { translate } from "@/features/locale/i18n";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/serials/")({
  head: () => ({
    meta: [
      { title: translate("tvArchive.head.title") },
      { name: "description", content: translate("tvArchive.head.description") },
    ],
  }),
  component: TvPage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.serialArchive" />,
});

function TvPage() {
  return <TvArchivePage />;
}
