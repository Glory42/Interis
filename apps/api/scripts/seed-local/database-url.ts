const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "postgres"]);

const resolveLocalDatabaseUrl = (raw: string | undefined, action: "seed" | "backfill"): string => {
  if (!raw) {
    throw new Error(
      "DIRECT_DATABASE_URL is required. Point it at the local Postgres started by docker compose.",
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error("DIRECT_DATABASE_URL is not a valid URL");
  }

  if (parsed.searchParams.has("host")) {
    throw new Error(
      `Refusing to ${action} a database URL with a host query parameter. Use the URL hostname instead.`,
    );
  }

  const hostname = parsed.hostname.replace(/^\[(.*)\]$/, "$1");

  if (/\.neon\.tech$/i.test(hostname)) {
    throw new Error(
      `Refusing to ${action} a Neon database. Use the local Postgres from docker compose.`,
    );
  }

  if (!LOCAL_HOSTS.has(hostname)) {
    throw new Error(
      `Refusing to ${action} non-local Postgres host "${parsed.hostname}". Use localhost/docker postgres.`,
    );
  }

  return raw;
};

export const resolveSeedDatabaseUrl = (raw: string | undefined): string =>
  resolveLocalDatabaseUrl(raw, "seed");

export const resolveBackfillDatabaseUrl = (raw: string | undefined): string =>
  resolveLocalDatabaseUrl(raw, "backfill");
