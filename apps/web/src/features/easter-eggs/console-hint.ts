export const PROJECTION_BOOTH_PATH = "/projection-booth";

// A quiet postcard in the browser console for anyone who opens devtools.
export const installProjectionBoothConsoleHint = (): void => {
  if (typeof console === "undefined" || typeof console.info !== "function") {
    return;
  }

  console.info(
    "%cThis is cinema.%c The projection booth is open: %c" + PROJECTION_BOOTH_PATH,
    "background:#c4a7e7;color:#191724;font-weight:700;padding:2px 6px;border-radius:2px;",
    "color:#e0def4;",
    "color:#ebbcba;font-family:monospace;font-weight:700;",
  );
};
