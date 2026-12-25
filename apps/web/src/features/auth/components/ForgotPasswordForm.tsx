import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useRequestPasswordReset, useResetPassword } from "@/features/auth/hooks/useAuth";
import { PASSWORD_MAX, PASSWORD_MIN, PASSWORD_RULES } from "@/lib/password";
import { FormField, PasswordLengthHint } from "@/components/ui/FormField";
import { maskEmail } from "@/lib/mask-email";
import { localizedApiErrorMessage } from "@/lib/api-error-message";

const StepLabel = ({ step }: { step: 1 | 2 | 3 }) => {
  const { t } = useTranslation();
  return <p className="mono-meta mb-3 uppercase text-muted-foreground">{t("auth.forgot.step", { step })}</p>;
};

const FormError = ({ message }: { message: string | null }) =>
  message ? (
    <p role="alert" className="body-s text-[color:var(--danger)]">
      {message}
    </p>
  ) : null;

// Email → question and new password → done.
export const ForgotPasswordForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { mutateAsync: requestReset, isPending: isLookupPending } = useRequestPasswordReset();
  const { mutateAsync: resetPassword, isPending: isResetPending } = useResetPassword();

  const [email, setEmail] = useState("");
  const [question, setQuestion] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);

  const errorOf = (error: unknown) =>
    localizedApiErrorMessage(error) ?? t("auth.errors.unexpected");

  const handleLookup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    try {
      setQuestion(await requestReset({ email: email.trim() }));
    } catch (error) {
      setFormError(errorOf(error));
    }
  };

  const handleReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    try {
      await resetPassword({ email: email.trim(), answer, newPassword });
      setIsDone(true);
    } catch (error) {
      setFormError(errorOf(error));
    }
  };

  if (isDone) {
    return (
      <div className="space-y-4">
        <StepLabel step={3} />
        <h2 className="display-3 text-foreground">{t("auth.forgot.updatedTitle")}</h2>
        <p className="body-s text-muted-foreground">{t("auth.forgot.updatedBody")}</p>
        <Button className="w-full" size="md" onClick={() => void navigate({ to: "/login" })}>
          {t("auth.forgot.goSignIn")}
        </Button>
      </div>
    );
  }

  if (question) {
    return (
      <form className="space-y-4" onSubmit={(event) => void handleReset(event)}>
        <StepLabel step={2} />
        <p className="body-s text-muted-foreground">
          <span>{maskEmail(email.trim())}</span>
          {" · "}
          <button
            type="button"
            aria-label={t("auth.forgot.changeEmailAria")}
            onClick={() => {
              setQuestion(null);
              setFormError(null);
            }}
            className="text-primary hover:underline"
          >
            {t("auth.forgot.change")}
          </button>
        </p>
        <div>
          <p className="kicker mb-1 text-muted-foreground">{t("auth.forgot.yourQuestion")}</p>
          <p className="body text-foreground">{`“${question}”`}</p>
        </div>
        {/* Saves the new password against the right account in password managers. */}
        <input type="email" name="email" autoComplete="username" value={email.trim()} readOnly hidden />
        <FormField id="forgot-password-answer" name="answer" label={t("auth.forgot.answer")} autoComplete="off" maxLength={200} value={answer} onValueChange={setAnswer} required />
        <div>
          <FormField
            id="forgot-password-new-password"
            name="newPassword"
            label={t("auth.forgot.newPassword")}
            isPassword
            autoComplete="new-password"
            maxLength={PASSWORD_MAX}
            {...PASSWORD_RULES}
            value={newPassword}
            onValueChange={setNewPassword}
            required
          />
          <PasswordLengthHint length={newPassword.length} />
        </div>
        <FormError message={formError} />
        <Button className="w-full" size="md" type="submit" disabled={isResetPending || !answer.trim() || newPassword.length < PASSWORD_MIN}>
          {isResetPending ? t("auth.forgot.updating") : t("auth.forgot.setPassword")}
        </Button>
        <p className="body-s text-muted-foreground">{t("auth.forgot.signsOutEverywhere")}</p>
      </form>
    );
  }

  return (
    <form className="space-y-4" onSubmit={(event) => void handleLookup(event)}>
      <StepLabel step={1} />
      <FormField
        id="forgot-password-email"
        name="email"
        label={t("auth.forgot.email")}
        type="email"
        inputMode="email"
        autoComplete="username"
        value={email}
        onValueChange={setEmail}
        required
      />
      <FormError message={formError} />
      <Button className="w-full" size="md" type="submit" disabled={isLookupPending || !email.trim()}>
        {isLookupPending ? t("auth.forgot.lookingUp") : t("auth.forgot.continue")}
      </Button>
    </form>
  );
};
