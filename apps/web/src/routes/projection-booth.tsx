import { createFileRoute } from "@tanstack/react-router";
import { translate } from "@/features/locale/i18n";
import { ProjectionBoothPage } from "@/features/easter-eggs/pages/ProjectionBoothPage";

// Unlisted: reachable from the console hint, the search secret, or a guessed URL.
export const Route = createFileRoute("/projection-booth")({
  head: () => ({
    meta: [
      { title: translate("common.meta.projectionBoothTitle") },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ProjectionBoothPage,
});
