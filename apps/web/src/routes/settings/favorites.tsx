import { Navigate, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/settings/favorites")({
  component: SettingsFavoritesPage,
});

// Top 4 lives inside the combined Profile tab now; keep old links working.
function SettingsFavoritesPage() {
  return <Navigate to="/settings/profile" hash="top-4" replace />;
}
