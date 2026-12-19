import { createFileRoute } from "@tanstack/react-router";
import { ProjectionBoothPage } from "@/features/easter-eggs/pages/ProjectionBoothPage";

// Unlisted: reachable from the console hint, the search secret, or a guessed URL.
export const Route = createFileRoute("/projection-booth")({
  head: () => ({
    meta: [
      { title: "Projection Booth · Interis" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ProjectionBoothPage,
});
