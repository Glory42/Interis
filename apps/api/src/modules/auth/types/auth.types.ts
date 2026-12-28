export type AuthUser = {
  id: string;
  email: string;
  username: string;
  displayUsername: string | null;
  name: string;
};

export type RequestSession = {
  id: string;
  userId: string;
  isAdmin: boolean;
};

export type AccessTokenClaims = {
  userId: string;
  sessionId: string;
};

export type SessionDeviceInfo = {
  userAgent?: string | null;
  ipAddress?: string | null;
};

export type IssuedSession = {
  sessionId: string;
  userId: string;
  accessToken: string;
  accessTokenExpiresAt: Date;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
};

export type AccessTokenSession = Pick<
  IssuedSession,
  "sessionId" | "userId" | "accessToken" | "accessTokenExpiresAt"
>;

// `rotated: false` means the presented refresh token was the immediately
// previous one, still inside the concurrent-reuse grace window: only a fresh
// access token was issued and the browser must keep the refresh cookie the
// winning request already set.
export type CookieRefreshResult =
  | { rotated: true; session: IssuedSession }
  | { rotated: false; session: AccessTokenSession };
