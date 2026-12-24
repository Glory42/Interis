import type { ReactNode } from "react";
import { ProfileSettingsDraftContext } from "./ProfileSettingsDraftContext";
import type { ProfileSettingsDraft } from "@/features/settings/hooks/useProfileSettingsDraft";

export const ProfileSettingsDraftProvider = ({
  value,
  children,
}: {
  value: ProfileSettingsDraft;
  children: ReactNode;
}) => (
  <ProfileSettingsDraftContext.Provider value={value}>
    {children}
  </ProfileSettingsDraftContext.Provider>
);
