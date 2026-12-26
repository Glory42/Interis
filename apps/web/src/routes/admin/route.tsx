import { Outlet, createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { requireAdminUser } from "@/lib/router/auth-guards";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/admin")({
  staticData: { requiresAuth: true },
  beforeLoad: async ({ context, location }) => {
    await requireAdminUser({ queryClient: context.queryClient, redirectPath: location.pathname });
  },
  component: AdminLayout,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.admin" />,
});

function AdminLayout() {
  return (
    <AdminShell>
      <Outlet />
    </AdminShell>
  );
}
