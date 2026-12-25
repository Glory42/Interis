import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { RESERVED_USERNAMES, USERNAME_MAX_LENGTH, normalizeUsername, validateUsernameInput } from "@/lib/username";
import { PASSWORD_MAX, PASSWORD_MIN, PASSWORD_RULES } from "@/lib/password";
import { FormField, PasswordLengthHint } from "@/components/ui/FormField";
import { LegalConsentNotice } from "@/features/legal/components/LegalConsentNotice";
import { localizedApiErrorMessage } from "@/lib/api-error-message";

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Fields are checked when you leave them; errors sit under the field, not in one box after submit.
export const RegisterForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { register, isRegisterPending } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [touched, setTouched] = useState({ username: false, email: false });
  const [formError, setFormError] = useState<string | null>(null);

  const usernameError = (raw: string) => {
    const normalized = normalizeUsername(raw);
    if (RESERVED_USERNAMES.has(normalized)) {
      return t("auth.register.reserved", { username: normalized });
    }
    return validateUsernameInput(normalized);
  };
  const emailError = (value: string) =>
    EMAIL_SHAPE.test(value.trim()) ? null : t("auth.register.emailInvalid");

  const errors = {
    username: touched.username && username ? usernameError(username) : null,
    email: touched.email && email ? emailError(email) : null,
  };
  const canSubmit =
    !usernameError(username) &&
    !emailError(email) &&
    password.length >= PASSWORD_MIN &&
    acceptedTerms;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setTouched({ username: true, email: true });
    if (!canSubmit) return;

    try {
      await register({
        username: normalizeUsername(username),
        email: email.trim(),
        password,
        acceptedTerms: true,
      });
      // Every new account sets up its recovery question next.
      await navigate({ to: "/setup-security-question" });
    } catch (error) {
      setFormError(
        localizedApiErrorMessage(error) ?? t("auth.errors.unexpected"),
      );
    }
  };

  return (
    <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)} noValidate>
      <FormField
        id="register-username"
        name="username"
        label={t("auth.register.username")}
        prefix="/profile/"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={USERNAME_MAX_LENGTH}
        value={username}
        onValueChange={setUsername}
        onBlur={() => setTouched((current) => ({ ...current, username: true }))}
        error={errors.username}
      />
      <FormField
        id="register-email"
        name="email"
        label={t("auth.register.email")}
        type="email"
        inputMode="email"
        autoComplete="username"
        value={email}
        onValueChange={setEmail}
        onBlur={() => setTouched((current) => ({ ...current, email: true }))}
        error={errors.email}
      />
      <div>
        <FormField
          id="register-password"
          name="password"
          label={t("auth.register.password")}
          isPassword
          autoComplete="new-password"
          maxLength={PASSWORD_MAX}
          {...PASSWORD_RULES}
          value={password}
          onValueChange={setPassword}
        />
        <PasswordLengthHint length={password.length} />
      </div>

      {formError ? (
        <p role="alert" className="body-s text-[color:var(--danger)]">
          {formError}
        </p>
      ) : null}

      <Button className="w-full" size="md" type="submit" disabled={!canSubmit || isRegisterPending}>
        {isRegisterPending ? t("auth.register.submitting") : t("auth.register.submit")}
      </Button>
      <LegalConsentNotice accepted={acceptedTerms} onAcceptedChange={setAcceptedTerms} />
    </form>
  );
};
