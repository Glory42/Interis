import { useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { translate } from "@/features/locale/i18n";
import { useUpdateMyTheme } from "@/features/theme/hooks/useTheme";
import { resolveThemeId } from "@/features/theme/theme-registry";
import { applyAndPersistTheme, readStoredThemeId } from "@/features/theme/theme-runtime";
import { localizedApiErrorMessage } from "@/lib/api-error-message";
import { showToast } from "@/lib/toast";

// One click applies and saves the theme: optimistic DOM + local storage first,
// then the account PUT, rolling back with a toast if the server rejects it.
export const useThemeSwitcher = () => {
  const { user } = useAuth();
  const updateTheme = useUpdateMyTheme();
  const baseThemeId = user
    ? resolveThemeId(user.themeId)
    : resolveThemeId(readStoredThemeId());

  const [activeOverride, setActiveOverride] = useState<string | null>(null);
  const [pendingThemeId, setPendingThemeId] = useState<string | null>(null);
  const [previousBaseThemeId, setPreviousBaseThemeId] = useState(baseThemeId);

  if (baseThemeId !== previousBaseThemeId) {
    setPreviousBaseThemeId(baseThemeId);
    setActiveOverride(null);
  }

  const themeId = activeOverride ?? baseThemeId;

  const changeTheme = async (nextThemeId: string): Promise<void> => {
    if (nextThemeId === themeId || pendingThemeId) {
      return;
    }

    const previousThemeId = themeId;
    const appliedThemeId = applyAndPersistTheme(nextThemeId);
    setActiveOverride(appliedThemeId);

    if (!user) {
      return;
    }

    setPendingThemeId(appliedThemeId);
    try {
      const persistedThemeId = await updateTheme.mutateAsync(appliedThemeId);
      setActiveOverride(applyAndPersistTheme(persistedThemeId));
    } catch (error) {
      applyAndPersistTheme(previousThemeId, { animate: false });
      setActiveOverride(null);
      showToast(
        translate("common.toast.themeErrorTitle"),
        localizedApiErrorMessage(error) ?? translate("common.toast.themeErrorDetail"),
        { tone: "danger" },
      );
    } finally {
      setPendingThemeId(null);
    }
  };

  return {
    themeId,
    changeTheme,
    isPending: pendingThemeId !== null,
  };
};
