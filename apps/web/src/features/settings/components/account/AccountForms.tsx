import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { changeCurrentUserEmail, changeCurrentUserPassword } from "@/features/auth/api";
import { authKeys, useSetSecurityQuestion } from "@/features/auth/hooks/useAuth";
import { localizedApiErrorMessage } from "@/lib/api-error-message";
import { PASSWORD_MAX, PASSWORD_MIN, PASSWORD_RULES } from "@/lib/password";
import { sessionKeys } from "@/features/settings/hooks/useAccountSessions";
import { FormField, PasswordLengthHint } from "@/components/ui/FormField";

type FormProps = { onClose: () => void; onDone: (message: string) => void };

const errorOf = (error: unknown, fallback: string) =>
  localizedApiErrorMessage(error) ?? fallback;

const FormActions = ({ onClose, submitLabel, disabled, isPending }: { onClose: () => void; submitLabel: string; disabled: boolean; isPending: boolean }) => {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-end gap-2">
      <Button type="button" variant="outline" size="md" onClick={onClose}>
        {t("settings.actions.cancel")}
      </Button>
      <Button type="submit" size="md" disabled={disabled || isPending}>
        {isPending ? t("settings.status.saving") : submitLabel}
      </Button>
    </div>
  );
};

const FormError = ({ message }: { message: string | null }) =>
  message ? (
    <p role="alert" className="body-s text-[color:var(--danger)]">
      {message}
    </p>
  ) : null;

export const EmailForm = ({ onClose, onDone }: FormProps) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: changeCurrentUserEmail,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: authKeys.me }),
  });
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      await mutation.mutateAsync({ newEmail: newEmail.trim().toLowerCase(), currentPassword: password });
      onDone(t("settings.account.forms.success.emailUpdated"));
    } catch (caught) {
      setError(errorOf(caught, t("settings.account.forms.errors.updateEmail")));
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-3">
      <FormField id="settings-new-email" label={t("settings.account.forms.email.newEmail")} type="email" autoComplete="email" value={newEmail} onValueChange={setNewEmail} />
      <FormField id="settings-email-password" label={t("settings.account.forms.email.currentPassword")} isPassword autoComplete="current-password" value={password} onValueChange={setPassword} />
      <FormError message={error} />
      <FormActions onClose={onClose} submitLabel={t("settings.account.forms.email.submit")} disabled={!newEmail.trim() || !password} isPending={mutation.isPending} />
    </form>
  );
};

export const PasswordForm = ({ onClose, onDone }: FormProps) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: changeCurrentUserPassword,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionKeys.list }),
  });
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const remaining = PASSWORD_MIN - newPassword.length;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      await mutation.mutateAsync({ currentPassword, newPassword, revokeOtherSessions });
      onDone(t("settings.account.forms.success.passwordChanged"));
    } catch (caught) {
      setError(errorOf(caught, t("settings.account.forms.errors.changePassword")));
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-3">
      <FormField id="settings-current-password" label={t("settings.account.forms.password.currentPassword")} isPassword autoComplete="current-password" value={currentPassword} onValueChange={setCurrentPassword} />
      <div>
        <FormField
          id="settings-new-password"
          label={t("settings.account.forms.password.newPassword")}
          isPassword
          autoComplete="new-password"
          maxLength={PASSWORD_MAX}
          {...PASSWORD_RULES}
          value={newPassword}
          onValueChange={setNewPassword}
        />
        <PasswordLengthHint length={newPassword.length} />
      </div>
      <label className="body-s flex items-center gap-2 text-foreground">
        <input type="checkbox" checked={revokeOtherSessions} onChange={(event) => setRevokeOtherSessions(event.target.checked)} className="accent-[color:var(--primary)]" />
        {t("settings.account.forms.password.signOutOtherDevices")}
      </label>
      <FormError message={error} />
      <FormActions onClose={onClose} submitLabel={t("settings.account.forms.password.submit")} disabled={!currentPassword || remaining > 0} isPending={mutation.isPending} />
    </form>
  );
};

export const RecoveryQuestionForm = ({ onClose, onDone, isReplacing }: FormProps & { isReplacing: boolean }) => {
  const { t } = useTranslation();
  const mutation = useSetSecurityQuestion();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      await mutation.mutateAsync({
        question: question.trim(),
        answer: answer.trim(),
        currentPassword: isReplacing ? password : undefined,
      });
      onDone(t("settings.account.forms.success.questionSaved"));
    } catch (caught) {
      setError(errorOf(caught, t("settings.account.forms.errors.saveQuestion")));
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-3">
      <FormField id="settings-question" label={t("settings.account.forms.question.question")} maxLength={200} value={question} onValueChange={setQuestion} />
      <FormField id="settings-answer" label={t("settings.account.forms.question.answer")} maxLength={200} autoComplete="off" value={answer} onValueChange={setAnswer} />
      {isReplacing ? (
        <FormField id="settings-question-password" label={t("settings.account.forms.question.currentPassword")} isPassword autoComplete="current-password" value={password} onValueChange={setPassword} />
      ) : null}
      <FormError message={error} />
      <FormActions
        onClose={onClose}
        submitLabel={t("settings.account.forms.question.submit")}
        disabled={question.trim().length < 4 || !answer.trim() || (isReplacing && !password)}
        isPending={mutation.isPending}
      />
    </form>
  );
};
