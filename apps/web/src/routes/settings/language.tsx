import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/settings/language")({
  beforeLoad: () => {
    throw redirect({ to: "/settings/preferences" });
  },
});
