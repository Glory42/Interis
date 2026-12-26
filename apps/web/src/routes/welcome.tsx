import { createFileRoute } from "@tanstack/react-router";
import { OnboardingPage, type OnboardingStep } from "@/features/onboarding/pages/OnboardingPage";
import { translate } from "@/features/locale/i18n";
import { requirePendingOnboarding } from "@/lib/router/auth-guards";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

type WelcomeSearch = { step?: OnboardingStep };

export const Route = createFileRoute("/welcome")({
  validateSearch: (search: Record<string, unknown>): WelcomeSearch =>
    search.step === "people" ? { step: "people" } : {},
  staticData: { requiresAuth: true },
  beforeLoad: async ({ context }) => {
    await requirePendingOnboarding({ queryClient: context.queryClient });
  },
  head: () => ({
    meta: [
      { title: translate("onboarding.meta.title") },
      { name: "description", content: translate("onboarding.meta.description") },
    ],
  }),
  component: WelcomeRoute,
  errorComponent: (props) => <RouteErrorBoundary {...props} titleKey="onboarding.routeError.title" />,
});

function WelcomeRoute() {
  const { step = "taste" } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <OnboardingPage
      step={step}
      onStepChange={(next) => void navigate({ search: next === "taste" ? {} : { step: next } })}
    />
  );
}
