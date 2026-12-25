import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { authKeys, useAuth } from "@/features/auth/hooks/useAuth";
import { updateMyLocale } from "@/features/locale/api";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { readStoredLocale } from "@/features/locale/locale-storage";
import { getActiveLocale } from "@/features/locale/locale-store";
import { applyLocaleSwitchToQueryCache } from "@/features/locale/query-key";
import type { MeProfile } from "@/types/api";

// Applies the account locale once /users/me loads, and pushes an explicit
// guest preference into a null profile locale with a single PUT.
export const useLocaleAccountSync = (): void => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const router = useRouter();
  const attemptedUserIdRef = useRef<string | null>(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!user) {
      attemptedUserIdRef.current = null;
      return;
    }

    if (user.locale) {
      const previous = getActiveLocale();
      if (previous !== user.locale) {
        setActiveLocale(user.locale, { persist: true });
        applyLocaleSwitchToQueryCache(queryClient, previous, user.locale);
        void router.invalidate();
      }
      return;
    }

    if (inFlightRef.current || attemptedUserIdRef.current === user.id) {
      return;
    }

    const storedLocale = readStoredLocale();
    if (!storedLocale) {
      return;
    }

    attemptedUserIdRef.current = user.id;
    inFlightRef.current = true;

    void updateMyLocale(storedLocale)
      .then((savedLocale) => {
        queryClient.setQueryData<MeProfile | null>(authKeys.me, (current) =>
          current && current.id === user.id
            ? { ...current, locale: savedLocale }
            : current,
        );
      })
      .catch(() => {
        // Keep the local preference and try again on the next sign-in.
      })
      .finally(() => {
        inFlightRef.current = false;
      });
  }, [user, queryClient, router]);
};
