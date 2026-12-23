import { z } from "zod";

export const authUserSchema = z
  .object({
    id: z.string(),
    email: z.string().email(),
    username: z.string(),
    displayUsername: z.string().nullable(),
    name: z.string(),
  })
  .passthrough();

export const signUpEmailInputSchema = z.object({
  username: z.string().min(1).max(64),
  email: z.string().email(),
  password: z.string().min(1).max(256),
  // Self-attested at signup, Letterboxd-style: at least 16 and accepts the Terms.
  acceptedTerms: z.literal(true),
});

export const signInEmailInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(256),
});

export const refreshTokenInputSchema = z.object({
  refreshToken: z.string().min(1).max(512),
});

export const signOutTokenInputSchema = refreshTokenInputSchema;

export const nativeTokenPairSchema = z.object({
  accessToken: z.string(),
  accessTokenExpiresAt: z.string(),
  refreshToken: z.string(),
  refreshTokenExpiresAt: z.string(),
});

export const nativeTokenResponseSchema = z
  .object({
    user: authUserSchema,
    accessToken: z.string(),
    accessTokenExpiresAt: z.string(),
    refreshToken: z.string(),
    refreshTokenExpiresAt: z.string(),
  })
  .passthrough();

export const refreshTokenResponseSchema = nativeTokenResponseSchema;

export const accountSessionSchema = z
  .object({
    id: z.string(),
    deviceLabel: z.string(),
    ipAddressMasked: z.string().nullable(),
    createdAt: z.string(),
    lastActiveAt: z.string(),
    isCurrent: z.boolean(),
  })
  .passthrough();

export const accountSessionsResponseSchema = z
  .object({
    sessions: z.array(accountSessionSchema),
    hasMore: z.boolean(),
  })
  .passthrough();

export const revokeOtherSessionsResponseSchema = z.object({
  revokedCount: z.number().int().nonnegative(),
});

export type AuthUser = z.infer<typeof authUserSchema>;
export type NativeTokenPair = z.infer<typeof nativeTokenPairSchema>;
export type NativeTokenResponse = z.infer<typeof nativeTokenResponseSchema>;
export type AccountSession = z.infer<typeof accountSessionSchema>;
export type AccountSessionsResponse = z.infer<typeof accountSessionsResponseSchema>;
