import { SettingsSectionSkeleton } from "@/components/ui/PageSkeletons";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { EmailForm, PasswordForm, RecoveryQuestionForm } from "@/features/settings/components/account/AccountForms";
import { maskEmail } from "@/lib/mask-email";
import { SettingsSessionsSection } from "@/features/settings/components/sections/SettingsSessionsSection";
import { SettingsSectionHeader } from "@/features/settings/components/SettingsSectionHeader";

type OpenForm = "email" | "password" | "question" | null;

type RowProps = {
  label: string;
  value: string;
  action: string;
  actionLabel: string;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
};

const AccountRow = ({ label, value, action, actionLabel, isOpen, onToggle, children }: RowProps) => {
  const { t } = useTranslation();
  return (
    <div className="border-b border-[color:var(--line)] py-3.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="w-full text-xs font-medium text-foreground sm:w-40 sm:shrink-0">{label}</span>
        <span className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">
          {isOpen ? t("settings.account.editingBelow") : value}
        </span>
        <button
          type="button"
          aria-label={actionLabel}
          aria-expanded={isOpen}
          onClick={onToggle}
          className="ml-auto text-xs font-medium text-primary hover:underline"
        >
          {isOpen ? t("settings.account.close") : action}
        </button>
      </div>
      {isOpen ? <div className="mt-3 max-w-md">{children}</div> : null}
    </div>
  );
};

// One form opens at a time; each asks for the current password the same way.
export const SettingsAuthSection = () => {
  const { t } = useTranslation();
  const { user, isUserLoading } = useAuth();
  const [openForm, setOpenForm] = useState<OpenForm>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (isUserLoading || !user) {
    return <SettingsSectionSkeleton label={t("settings.account.loading")} />;
  }

  const toggle = (form: Exclude<OpenForm, null>) => () => {
    setNotice(null);
    setOpenForm((current) => (current === form ? null : form));
  };
  const close = () => setOpenForm(null);
  const done = (message: string) => {
    setOpenForm(null);
    setNotice(message);
  };

  return (
    <div>
      <SettingsSectionHeader
        title={t("settings.account.title")}
        description={t("settings.account.description")}
      />
      <section>
        <div className="border-t border-[color:var(--line)]">
          <AccountRow
            label={t("settings.account.labels.email")}
            value={maskEmail(user.email)}
            action={t("settings.account.change")}
            actionLabel={t("settings.account.actions.changeEmail")}
            isOpen={openForm === "email"}
            onToggle={toggle("email")}
          >
            <EmailForm onClose={close} onDone={done} />
          </AccountRow>
          <AccountRow
            label={t("settings.account.labels.password")}
            value="••••••••"
            action={t("settings.account.change")}
            actionLabel={t("settings.account.actions.changePassword")}
            isOpen={openForm === "password"}
            onToggle={toggle("password")}
          >
            <PasswordForm onClose={close} onDone={done} />
          </AccountRow>
          <AccountRow
            label={t("settings.account.labels.recoveryQuestion")}
            value={user.hasSecurityQuestion ? t("settings.account.values.set") : t("settings.account.values.notSet")}
            action={
              user.hasSecurityQuestion
                ? t("settings.account.actions.replace")
                : t("settings.account.actions.setUp")
            }
            actionLabel={
              user.hasSecurityQuestion
                ? t("settings.account.actions.replaceQuestion")
                : t("settings.account.actions.setUpQuestion")
            }
            isOpen={openForm === "question"}
            onToggle={toggle("question")}
          >
            <RecoveryQuestionForm onClose={close} onDone={done} isReplacing={user.hasSecurityQuestion} />
          </AccountRow>
        </div>
        {notice ? <p className="mt-3 text-xs text-primary">{notice}</p> : null}
      </section>
      <SettingsSessionsSection />
    </div>
  );
};
