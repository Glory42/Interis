const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "postgres"]);

export const resolveSeedDatabaseUrl = (raw: string | undefined): string => {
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
      "Refusing to seed a database URL with a host query parameter. Use the URL hostname instead.",
    );
  }

  const hostname = parsed.hostname.replace(/^\[(.*)\]$/, "$1");

  if (/\.neon\.tech$/i.test(hostname)) {
    throw new Error("Refusing to seed a Neon database. Use the local Postgres from docker compose.");
  }

  if (!LOCAL_HOSTS.has(hostname)) {
    throw new Error(
      `Refusing to seed non-local Postgres host "${parsed.hostname}". Use localhost/docker postgres.`,
    );
  }

  return raw;
};
