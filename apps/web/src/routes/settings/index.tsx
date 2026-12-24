import { Navigate, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/settings/")({
  component: SettingsIndexPage,
});

// Settings now uses the same tab layout on every screen size; /settings opens Profile.
function SettingsIndexPage() {
  return <Navigate to="/settings/profile" replace />;
}
