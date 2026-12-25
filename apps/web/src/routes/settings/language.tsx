import { createFileRoute } from "@tanstack/react-router";
import { SettingsLanguageSection } from "@/features/settings/components/sections/SettingsLanguageSection";

export const Route = createFileRoute("/settings/language")({
  component: SettingsLanguagePage,
});

function SettingsLanguagePage() {
  return <SettingsLanguageSection />;
}
