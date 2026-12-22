import type { IncomingHttpHeaders } from "node:http";

const readHeader = (headers: IncomingHttpHeaders, name: string): string | undefined => {
  const value = headers[name];
  return Array.isArray(value) ? value[0] : value;
};

// Parses `Authorization: Bearer <token>` (scheme is case-insensitive).
export const getBearerTokenFromHeaders = (headers: IncomingHttpHeaders): string | null => {
  const raw = readHeader(headers, "authorization");
  if (!raw) {
    return null;
  }

  const match = /^Bearer\s+(\S+)$/i.exec(raw.trim());
  return match?.[1] ?? null;
};

export const hasAuthorizationHeader = (headers: IncomingHttpHeaders): boolean => {
  const raw = readHeader(headers, "authorization");
  return typeof raw === "string" && raw.trim().length > 0;
};
