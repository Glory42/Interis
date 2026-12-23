import { SettingsSectionSkeleton } from "@/components/ui/PageSkeletons";
import { useState, type ReactNode } from "react";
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

const AccountRow = ({ label, value, action, actionLabel, isOpen, onToggle, children }: RowProps) => (
  <div className="border-b border-[color:var(--line)] py-3.5">
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="w-full text-xs font-medium text-foreground sm:w-40 sm:shrink-0">{label}</span>
      <span className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">
        {isOpen ? "Editing below" : value}
      </span>
      <button
        type="button"
        aria-label={actionLabel}
        aria-expanded={isOpen}
        onClick={onToggle}
        className="ml-auto text-xs font-medium text-primary hover:underline"
      >
        {isOpen ? "Close" : action}
      </button>
    </div>
    {isOpen ? <div className="mt-3 max-w-md">{children}</div> : null}
  </div>
);

// One form opens at a time; each asks for the current password the same way.
export const SettingsAuthSection = () => {
  const { user, isUserLoading } = useAuth();
  const [openForm, setOpenForm] = useState<OpenForm>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (isUserLoading || !user) {
    return <SettingsSectionSkeleton label="Loading account settings" />;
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
        title="Account & security"
        description="Email, password, recovery question and signed-in devices."
      />
      <section>
        <div className="border-t border-[color:var(--line)]">
          <AccountRow label="Email" value={maskEmail(user.email)} action="Change" actionLabel="Change email" isOpen={openForm === "email"} onToggle={toggle("email")}>
            <EmailForm onClose={close} onDone={done} />
          </AccountRow>
          <AccountRow label="Password" value="••••••••" action="Change" actionLabel="Change password" isOpen={openForm === "password"} onToggle={toggle("password")}>
            <PasswordForm onClose={close} onDone={done} />
          </AccountRow>
          <AccountRow
            label="Recovery question"
            value={user.hasSecurityQuestion ? "Set" : "Not set"}
            action={user.hasSecurityQuestion ? "Replace" : "Set up"}
            actionLabel={user.hasSecurityQuestion ? "Replace recovery question" : "Set up recovery question"}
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
