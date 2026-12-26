import { SettingsSectionSkeleton } from "@/components/ui/PageSkeletons";
import { Outlet, createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { translate } from "@/features/locale/i18n";
import { SettingsLayout } from "@/features/settings/components/SettingsLayout";
import { requireAuthenticatedUser } from "@/lib/router/auth-guards";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/settings")({
  staticData: { requiresAuth: true },
  beforeLoad: async ({ context, location }) => {
    await requireAuthenticatedUser({
      queryClient: context.queryClient,
      redirectPath: location.pathname,
    });
  },
  head: () => ({
    meta: [
      { title: translate("settings.head.title") },
      { name: "description", content: translate("settings.head.description") },
    ],
  }),
  component: SettingsLayoutRoute,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.settings" />,
});

function SettingsLayoutRoute() {
  const { user, isUserLoading } = useAuth();

  return (
    <SettingsLayout>
      {isUserLoading || !user ? (
        <SettingsSectionSkeleton />
      ) : (
        <Outlet />
      )}
    </SettingsLayout>
  );
}
