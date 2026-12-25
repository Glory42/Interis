import { createFileRoute } from "@tanstack/react-router";
import { translate } from "@/features/locale/i18n";
import { SettingsLanguageSection } from "@/features/settings/components/sections/SettingsLanguageSection";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/settings/language")({
  head: () => ({
    meta: [
      { title: translate("settings.head.language.title") },
      { name: "description", content: translate("settings.head.language.description") },
    ],
  }),
  component: SettingsLanguagePage,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="common.routeError.titles.settings" />,
});

function SettingsLanguagePage() {
  return <SettingsLanguageSection />;
}
