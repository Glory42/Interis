import { useAuth } from "@/features/auth/hooks/useAuth";
import { useUpdateMyTheme } from "@/features/theme/hooks/useTheme";
import {
  SECRET_THEME_ID,
  SECRET_THEME_LABEL,
  clearPendingSecretThemeSave,
  markPendingSecretThemeSave,
  unlockSecretTheme,
} from "@/features/theme/secret-theme";
import { applyAndPersistTheme } from "@/features/theme/theme-runtime";
import { showToast } from "@/lib/toast";

const showSecretThemeSaveError = (): void => {
  showToast(
    `Couldn't save ${SECRET_THEME_LABEL} to your account`,
    "It will stay on this device and we'll try again when your account next loads.",
    { tone: "danger" },
  );
};

// Unlocks the secret theme, switches to it, and saves it to the account when signed in.
export const useUnlockSecretTheme = (): (() => void) => {
  const { user } = useAuth();
  const updateThemeMutation = useUpdateMyTheme();

  return () => {
    const isNewlyUnlocked = unlockSecretTheme();
    applyAndPersistTheme(SECRET_THEME_ID);

    if (!user) {
      markPendingSecretThemeSave();
      showToast(
        isNewlyUnlocked ? "Secret theme unlocked" : SECRET_THEME_LABEL,
        "Unlocked on this device. Sign in to save it to your account.",
        { tone: "success" },
      );
      return;
    }

    showToast(
      isNewlyUnlocked ? "Secret theme unlocked" : SECRET_THEME_LABEL,
      "The secret print is yours — it lives in Settings → Preferences.",
      { tone: "success" },
    );

    updateThemeMutation.mutate(SECRET_THEME_ID, {
      onSuccess: () => {
        clearPendingSecretThemeSave();
      },
      onError: () => {
        markPendingSecretThemeSave();
        showSecretThemeSaveError();
      },
    });
  };
};
