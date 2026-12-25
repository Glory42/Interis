import type { WidenStrings } from "../types";
import type { enDataTransfer } from "../en/dataTransfer";

export const trDataTransfer = {
  errors: {
    exportFailed: "Dışa aktarma başarısız",
    importFailed: "İçe aktarma başarısız",
    importFailedFallback: "İçe aktarma başarısız.",
  },
  page: {
    title: "Verilerin",
    description: "Günlüğünü yanına al ya da başka bir yerden içeri getir.",
    exportTitle: "Günlük dışa aktarma",
    exporting: "Dışa aktarılıyor…",
    downloadCsv: "CSV indir",
    exportColumns:
      "Tarih · Tür · Başlık · Yıl · TMDB · Puan · Tekrar · İnceleme · Spoiler",
    exportError: "Dışa aktarma başarısız. Lütfen tekrar dene.",
    importTitle: "İçe aktar",
    selectedFile: "{{name}} · {{size}} KB",
    chooseCsv: "CSV seç…",
    importAction: "İçe aktar",
    importHint:
      "Letterboxd günlüğü / incelemeler / izlenenler / izleme listesi · Interis CSV · yinelenenler atlanır",
    importRunning:
      "İçe aktarma sürüyor — {{processed}} / {{total}} işlendi",
    view: "Görüntüle",
    lastImport:
      "Son içe aktarma: {{imported}} içe alındı · {{skipped}} atlandı · {{failed}} başarısız",
    viewLog: "Kaydı görüntüle",
  },
  dialog: {
    statusImporting: "içe aktarılıyor",
    statusDone: "içe aktarma tamamlandı",
    statusError: "içe aktarma başarısız",
    closeAria: "İçe aktarma penceresini kapat",
    starting: "> İçe aktarma başlıyor ({{total}} kayıt)…",
    errorLine: "> Hata: {{message}}",
    processing: "> İşleniyor {{processed}} / {{total}}…",
    done:
      "> Tamamlandı — {{imported}} içe alındı · {{skipped}} atlandı · {{failed}} başarısız",
    stats: {
      total: "Toplam",
      imported: "İçe alınan",
      skipped: "Atlanan",
      failed: "Başarısız",
    },
    workInBackground: "Arka planda çalıştır",
    close: "Kapat",
    emptyTitle: "—",
  },
} as const satisfies WidenStrings<typeof enDataTransfer>;
