import { createFileRoute } from "@tanstack/react-router";
import { UpNextPage } from "@/features/tv/components/up-next/UpNextPage";
import { translate } from "@/features/locale/i18n";
import { upNextQueryOptions } from "@/features/tv/hooks/useTv";
import { requireAuthenticatedUser } from "@/lib/router/auth-guards";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/serials/up-next")({
  staticData: { requiresAuth: true },
  beforeLoad: async ({ context, location }) => {
    await requireAuthenticatedUser({ queryClient: context.queryClient, redirectPath: location.pathname });
  },
  head: () => ({
    meta: [
      { title: translate("tvUpNext.head.title") },
      { name: "description", content: translate("tvUpNext.head.description") },
    ],
  }),
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(upNextQueryOptions());
  },
  component: UpNextPage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.upNext" />,
});
