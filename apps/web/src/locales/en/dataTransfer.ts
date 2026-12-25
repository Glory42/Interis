export const enDataTransfer = {
  errors: {
    exportFailed: "Export failed",
    importFailed: "Import failed",
    importFailedFallback: "Import failed.",
  },
  page: {
    title: "Your data",
    description: "Take your diary with you, or bring it in from elsewhere.",
    exportTitle: "Diary export",
    exporting: "Exporting…",
    downloadCsv: "Download CSV",
    exportColumns:
      "Date · Type · Title · Year · TMDB · Rating · Rewatch · Review · Spoilers",
    exportError: "Export failed. Please try again.",
    importTitle: "Import",
    selectedFile: "{{name}} · {{size}} KB",
    chooseCsv: "Choose CSV…",
    importAction: "Import",
    importHint:
      "Letterboxd diary / reviews / watched / watchlist · Interis CSV · duplicates skipped",
    importRunning: "Import running — {{processed}} / {{total}} processed",
    view: "View",
    lastImport:
      "Last import: {{imported}} imported · {{skipped}} skipped · {{failed}} failed",
    viewLog: "View log",
  },
  dialog: {
    statusImporting: "importing",
    statusDone: "import complete",
    statusError: "import failed",
    closeAria: "Close import dialog",
    starting: "> Starting import ({{total}} entries)…",
    errorLine: "> Error: {{message}}",
    processing: "> Processing {{processed}} / {{total}}…",
    done: "> Done — {{imported}} imported · {{skipped}} skipped · {{failed}} failed",
    stats: {
      total: "Total",
      imported: "Imported",
      skipped: "Skipped",
      failed: "Failed",
    },
    workInBackground: "Work in background",
    close: "Close",
    emptyTitle: "—",
  },
} as const;
