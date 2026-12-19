import { useEffect, useRef } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useUpdateMyTheme } from "@/features/theme/hooks/useTheme";
import {
  SECRET_THEME_ID,
  SECRET_THEME_LABEL,
  clearPendingSecretThemeSave,
  hasPendingSecretThemeSave,
} from "@/features/theme/secret-theme";
import { showToast } from "@/lib/toast";

// A guest's unlocked secret theme follows them into the account they next sign in or sign up to.
export const useSecretThemeAccountSync = (): void => {
  const { user } = useAuth();
  const { mutateAsync } = useUpdateMyTheme();
  const inFlightRef = useRef(false);
  const attemptedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!user) {
      attemptedUserIdRef.current = null;
      return;
    }

    if (
      inFlightRef.current ||
      attemptedUserIdRef.current === user.id ||
      !hasPendingSecretThemeSave()
    ) {
      return;
    }

    inFlightRef.current = true;
    attemptedUserIdRef.current = user.id;

    // mutateAsync resolves even if StrictMode detached the observer while this effect started.
    void mutateAsync(SECRET_THEME_ID)
      .then(() => {
        inFlightRef.current = false;
        attemptedUserIdRef.current = null;
        clearPendingSecretThemeSave();
        showToast(
          `${SECRET_THEME_LABEL} saved to your account`,
          "The secret print follows you across devices.",
          { tone: "success" },
        );
      })
      .catch(() => {
        inFlightRef.current = false;
        showToast(
          `Couldn't save ${SECRET_THEME_LABEL} to your account`,
          "It will stay on this device and we'll try again when your account next loads.",
          { tone: "danger" },
        );
      });
  }, [user, mutateAsync]);
};
