import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/settings/theme")({
  beforeLoad: () => {
    throw redirect({ to: "/settings/preferences" });
  },
});
