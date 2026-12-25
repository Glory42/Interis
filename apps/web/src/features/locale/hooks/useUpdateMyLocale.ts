import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Locale } from "@interis/contracts";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { updateMyLocale } from "@/features/locale/api";

export const useUpdateMyLocale = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (locale: Locale) => updateMyLocale(locale),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: authKeys.me });
    },
  });
};
