import { createFileRoute } from "@tanstack/react-router";
import { LegalIndexPage } from "@/features/legal/components/LegalIndexPage";
import { translate } from "@/features/locale/i18n";

export const Route = createFileRoute("/legal/")({
  head: () => ({
    meta: [
      { title: translate("legal.head.title") },
      { name: "description", content: translate("legal.head.description") },
    ],
  }),
  component: LegalIndexPage,
});
