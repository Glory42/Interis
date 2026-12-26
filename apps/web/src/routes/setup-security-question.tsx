import { createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { SetupSecurityQuestionForm } from "@/features/auth/components/SetupSecurityQuestionForm";
import { translate } from "@/features/locale/i18n";
import { requireAuthenticatedUser } from "@/lib/router/auth-guards";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/setup-security-question")({
  staticData: { requiresAuth: true },
  beforeLoad: async ({ context }) => {
    await requireAuthenticatedUser({
      queryClient: context.queryClient,
      skipSecurityQuestionCheck: true,
    });
  },
  head: () => ({
    meta: [
      { title: translate("auth.setupQuestion.head.title") },
      { name: "description", content: translate("auth.setupQuestion.head.description") },
    ],
  }),
  component: SetupSecurityQuestionPage,
  errorComponent: (props) => (
    <RouteErrorBoundary {...props} titleKey="auth.setupQuestion.routeError.title" />
  ),
});

function SetupSecurityQuestionPage() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="overflow-hidden rounded-[3px] border border-[color:var(--line)]">
        <div className="slate mono-meta uppercase">
          <span>{t("auth.setupQuestion.pageHeader")}</span>
          <span />
        </div>
        <div className="max-w-md p-5 sm:p-8">
          <SetupSecurityQuestionForm />
        </div>
      </div>
    </section>
  );
}
