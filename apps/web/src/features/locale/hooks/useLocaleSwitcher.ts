import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import type { Locale } from "@interis/contracts";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLocale } from "@/features/locale/useLocale";
import { translate } from "@/features/locale/i18n";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { getActiveLocale } from "@/features/locale/locale-store";
import { applyLocaleSwitchToQueryCache } from "@/features/locale/query-key";
import { useUpdateMyLocale } from "@/features/locale/hooks/useUpdateMyLocale";
import { localizedApiErrorMessage } from "@/lib/api-error-message";
import { showToast } from "@/lib/toast";

export const useLocaleSwitcher = () => {
  const locale = useLocale();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();
  const updateLocale = useUpdateMyLocale();
  const [pendingLocale, setPendingLocale] = useState<Locale | null>(null);

  const applyLocale = (next: Locale): Locale => {
    const previous = getActiveLocale();
    if (next === previous) {
      return previous;
    }

    setActiveLocale(next, { persist: true });
    applyLocaleSwitchToQueryCache(queryClient, previous, next);
    void router.invalidate();
    return previous;
  };

  const changeLocale = async (next: Locale): Promise<void> => {
    if (next === getActiveLocale() || pendingLocale) {
      return;
    }

    const previous = applyLocale(next);
    if (!user) {
      return;
    }

    setPendingLocale(next);
    try {
      await updateLocale.mutateAsync(next);
    } catch (error) {
      applyLocale(previous);
      const detail =
        localizedApiErrorMessage(error) ??
        translate("common.toast.languageErrorDetail");
      showToast(translate("common.toast.languageErrorTitle"), detail, {
        tone: "danger",
      });
    } finally {
      setPendingLocale(null);
    }
  };

  return {
    locale,
    changeLocale,
    isPending: pendingLocale !== null,
  };
};
