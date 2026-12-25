import { Link, createFileRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { AuthPageHeader } from "@/features/auth/components/AuthPageHeader";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { requireGuestUser } from "@/lib/router/auth-guards";

export const Route = createFileRoute("/_authLayout/register")({
  beforeLoad: async ({ context }) => {
    await requireGuestUser(context.queryClient);
  },
  component: RegisterPage,
});

function RegisterPage() {
  const { t } = useTranslation();

  return (
    <>
      <AuthPageHeader title={t("auth.register.title")} subtitle={t("auth.register.subtitle")} />
      <RegisterForm />
      <p className="body-s mt-4 text-muted-foreground">
        {t("auth.register.haveOne")}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          {t("auth.register.signIn")}
        </Link>
      </p>
    </>
  );
}
