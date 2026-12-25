import type { WidenStrings } from "../types";
import type { enLists } from "../en/lists";

export const trLists = {
  addToList: {
    trigger: "Listeler",
    title: "Listeye ekle",
    loading: "Listelerin yükleniyor",
    error: "Listeler yüklenemedi.",
    empty: "Henüz liste yok. Aşağıdan bir tane oluştur.",
    titlePlaceholder: "Liste adı...",
    create: "Oluştur",
    cancel: "İptal",
    newList: "Yeni liste",
  },
  toasts: {
    createError: "Liste oluşturulamadı",
  },
} as const satisfies WidenStrings<typeof enLists>;
