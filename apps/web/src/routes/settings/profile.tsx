import { createFileRoute } from "@tanstack/react-router";
import { SettingsProfilePage } from "@/features/settings/pages/SettingsProfilePage";

export const Route = createFileRoute("/settings/profile")({
  component: SettingsProfilePage,
});
