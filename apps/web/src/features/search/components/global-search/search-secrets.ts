export type SearchSecret = "rosebud" | "intermission" | "projection-booth";

const SECRET_QUERIES: Record<string, SearchSecret> = {
  rosebud: "rosebud",
  intermission: "intermission",
  "this is cinema": "projection-booth",
};

export const getSearchSecret = (query: string): SearchSecret | null => {
  const normalized = query.trim().toLowerCase().replace(/\s+/g, " ");
  return SECRET_QUERIES[normalized] ?? null;
};
