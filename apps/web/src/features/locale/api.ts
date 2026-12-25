import {
  localeUpdateResponseSchema,
  type Locale,
} from "@interis/contracts";
import { apiRequest } from "@/lib/api-client";

export const updateMyLocale = async (locale: Locale): Promise<Locale> => {
  const response = await apiRequest<unknown, { locale: Locale }>(
    "/api/users/me/locale",
    {
      method: "PUT",
      body: { locale },
    },
  );

  return localeUpdateResponseSchema.parse(response).locale;
};
