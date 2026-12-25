import { Link, createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { AuthPageHeader } from "@/features/auth/components/AuthPageHeader";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";
import { requireGuestUser } from "@/lib/router/auth-guards";

export const Route = createFileRoute("/_authLayout/forgot-password")({
  beforeLoad: async ({ context }) => {
    await requireGuestUser(context.queryClient);
  },
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { t } = useTranslation();

  return (
    <>
      <AuthPageHeader title={t("auth.forgot.title")} subtitle={t("auth.forgot.subtitle")} />
      <ForgotPasswordForm />
      <p className="body-s mt-4 text-muted-foreground">
        {t("auth.forgot.remembered")}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          {t("auth.forgot.signIn")}
        </Link>
      </p>
    </>
  );
}
