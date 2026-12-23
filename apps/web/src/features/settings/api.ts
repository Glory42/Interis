import { apiRequest } from "@/lib/api-client";
import {
  accountSessionsResponseSchema,
  revokeOtherSessionsResponseSchema,
  type AccountSession,
  type AccountSessionsResponse,
} from "@/types/api";

export type AccountSessions = AccountSessionsResponse;
export type { AccountSession };

export const getAccountSessions = async (): Promise<AccountSessions> =>
  accountSessionsResponseSchema.parse(await apiRequest<unknown>("/api/auth/sessions"));

export const revokeAccountSession = async (sessionId: string): Promise<void> => {
  await apiRequest<unknown>(`/api/auth/sessions/${encodeURIComponent(sessionId)}`, { method: "DELETE" });
};

// Needs the current password (#136); the caller's own session stays signed in.
export const revokeOtherAccountSessions = async (currentPassword: string): Promise<{ revokedCount: number }> => {
  const response = await apiRequest<unknown, { currentPassword: string }>("/api/auth/sessions/revoke-others", {
    method: "POST",
    body: { currentPassword },
  });
  return revokeOtherSessionsResponseSchema.parse(response);
};
