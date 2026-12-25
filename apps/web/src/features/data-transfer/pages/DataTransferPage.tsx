import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Download, Upload } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { ImportDialog } from "../components/ImportDialog";
import { useImportStream } from "../hooks/useImportStream";
import { exportDiary } from "../api";
import { TickLoader } from "@/components/ui/tick-loader";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format-locale";

export const DataTransferPage = () => {
  const { t } = useTranslation();
  const exportMutation = useMutation({ mutationFn: exportDiary });
  const { state: importState, startImport, reset } = useImportStream();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const isImportRunning = importState.phase === "running";
  const isImportDone = importState.phase === "done";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedFile(e.target.files?.[0] ?? null);
  };

  const handleImport = () => {
    if (!selectedFile || isImportRunning) return;
    reset();
    setDialogOpen(true);
    void startImport(selectedFile);
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleBackground = () => setDialogOpen(false);

  const handleClose = () => {
    setDialogOpen(false);
    if (isImportDone) reset();
  };

  const handleReopen = () => setDialogOpen(true);

  return (
    <>
      <section>
        <h2 className="font-display text-[26px] leading-[1.1] font-bold">{t("dataTransfer.page.title")}</h2>
        <p className="mt-1.5 max-w-[560px] text-[12.5px] leading-[1.55] text-muted-foreground">{t("dataTransfer.page.description")}</p>
        <div className="mt-6 border-t border-[color:var(--line)]">
          <div className="border-b border-[color:var(--line)] py-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] text-foreground">{t("dataTransfer.page.exportTitle")}</span>
              <Button variant="outline" size="md" onClick={() => exportMutation.mutate()} disabled={exportMutation.isPending}>
                {exportMutation.isPending ? <TickLoader /> : <Download aria-hidden className="size-3.5" />}
                {exportMutation.isPending ? t("dataTransfer.page.exporting") : t("dataTransfer.page.downloadCsv")}
              </Button>
            </div>
            <p className="mt-1.5 font-mono text-[9px] tracking-[0.05em] uppercase text-muted-foreground">
              {t("dataTransfer.page.exportColumns")}
            </p>
            {exportMutation.isError ? <p className="mt-1.5 text-xs text-[color:var(--danger)]">{t("dataTransfer.page.exportError")}</p> : null}
          </div>

          <div className="border-b border-[color:var(--line)] py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[13px] text-foreground">{t("dataTransfer.page.importTitle")}</span>
              <div className="flex items-center gap-2">
                {selectedFile ? (
                  <span className="max-w-48 truncate text-xs text-muted-foreground">
                    {t("dataTransfer.page.selectedFile", {
                      name: selectedFile.name,
                      size: formatNumber(selectedFile.size / 1024, {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      }),
                    })}
                  </span>
                ) : null}
                <Button variant="outline" size="md" onClick={() => fileInputRef.current?.click()} disabled={isImportRunning}>
                  <Upload aria-hidden className="size-3.5" />
                  {t("dataTransfer.page.chooseCsv")}
                </Button>
                {selectedFile ? (
                  <Button size="md" onClick={handleImport} disabled={isImportRunning}>
                    {t("dataTransfer.page.importAction")}
                  </Button>
                ) : null}
              </div>
            </div>
            <p className="mt-1.5 font-mono text-[9px] tracking-[0.05em] uppercase text-muted-foreground">
              {t("dataTransfer.page.importHint")}
            </p>
            <input ref={fileInputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={handleFileChange} />

            {isImportRunning && !dialogOpen ? (
              <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <TickLoader />
                {t("dataTransfer.page.importRunning", {
                  processed: formatNumber(importState.processed),
                  total: formatNumber(importState.total),
                })}
                <button type="button" onClick={handleReopen} className="text-primary hover:underline">
                  {t("dataTransfer.page.view")}
                </button>
              </p>
            ) : null}
            {isImportDone && !dialogOpen ? (
              <p className="mt-2 text-xs text-muted-foreground">
                {t("dataTransfer.page.lastImport", {
                  imported: formatNumber(importState.summary.imported),
                  skipped: formatNumber(importState.summary.skipped),
                  failed: formatNumber(importState.summary.failed),
                })}{" "}
                <button type="button" onClick={handleReopen} className="text-primary hover:underline">
                  {t("dataTransfer.page.viewLog")}
                </button>
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <ImportDialog
        isOpen={dialogOpen}
        state={importState}
        onBackground={handleBackground}
        onClose={handleClose}
      />
    </>
  );
};
