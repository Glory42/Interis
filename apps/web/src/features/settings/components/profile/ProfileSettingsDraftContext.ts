import { createContext, useContext } from "react";
import type { ProfileSettingsDraft } from "@/features/settings/hooks/useProfileSettingsDraft";

export const ProfileSettingsDraftContext = createContext<ProfileSettingsDraft | null>(null);

export const useProfileSettingsDraft = (): ProfileSettingsDraft => {
  const draft = useContext(ProfileSettingsDraftContext);
  if (!draft) {
    throw new Error("useProfileSettingsDraft must be used inside ProfileSettingsDraftProvider");
  }
  return draft;
};
