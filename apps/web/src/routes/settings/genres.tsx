import { Navigate, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/settings/genres")({
  component: SettingsGenresPage,
});

// Genres lives inside the combined Profile tab now; keep old links working.
function SettingsGenresPage() {
  return <Navigate to="/settings/profile" hash="genres" replace />;
}
