import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { deleteCurrentUserAccount } from "@/features/auth/api";
import { authKeys, useAuth } from "@/features/auth/hooks/useAuth";
import { FormField } from "@/components/ui/FormField";
import { isApiError } from "@/lib/api-client";

// The password is the confirmation; the server checks it before deleting anything (#136).
export const SettingsDangerZone = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");

  const deleteMutation = useMutation({
    mutationFn: deleteCurrentUserAccount,
    onSuccess: async () => {
      // Nothing cached belongs to anyone anymore.
      queryClient.clear();
      queryClient.setQueryData(authKeys.me, null);
      await navigate({ to: "/" });
    },
  });

  if (!user) return null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (password && !deleteMutation.isPending) deleteMutation.mutate(password);
  };

  return (
    <section id="delete-account" className="scroll-mt-20 max-w-[640px] rounded-[4px] border border-[color:var(--danger)]/50 bg-[color-mix(in_srgb,var(--danger)_6%,transparent)] p-5">
      <h2 className="font-display text-[24px] leading-none font-bold text-[color:var(--danger)]">Danger zone</h2>
      <p className="mt-2 max-w-xl text-[12.5px] leading-[1.55] text-muted-foreground">
        {`Deletes @${user.username} with every log, review, list, post and comment. This can't be undone. `}
        <Link to="/settings/data" className="text-primary hover:underline">
          Download your diary first.
        </Link>
      </p>
      <form onSubmit={submit} className="mt-4 max-w-sm space-y-3">
        {/* Lets password managers pick the right account for the field below. */}
        <input type="text" name="username" autoComplete="username" value={user.username} readOnly hidden />
        <FormField
          id="settings-delete-password"
          label="Your password, to confirm"
          isPassword
          autoComplete="current-password"
          value={password}
          onValueChange={(value) => {
            setPassword(value);
            if (deleteMutation.isError) deleteMutation.reset();
          }}
        />
        {deleteMutation.isError ? (
          <p role="alert" className="text-xs text-[color:var(--danger)]">
            {`${isApiError(deleteMutation.error) ? deleteMutation.error.message : "Could not delete your account right now"}. Nothing was deleted.`}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={!password || deleteMutation.isPending}
          className="rounded-[3px] border border-[color:var(--danger)]/60 px-3.5 py-2 text-xs font-semibold text-[color:var(--danger)] transition-colors hover:bg-[color:var(--danger)]/10 disabled:opacity-40"
        >
          {deleteMutation.isPending ? "Deleting…" : `Delete @${user.username} forever`}
        </button>
      </form>
    </section>
  );
};
