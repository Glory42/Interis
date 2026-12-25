import type { WidenStrings } from "../types";
import type { enMediaLogEditor } from "../en/mediaLogEditor";

export const trMediaLogEditor = {
  mode: {
    log: "Kayıt",
    edit: "Kaydı düzenle",
    review: "İnceleme",
  },
  actions: {
    post: "Paylaş",
    save: "Kaydet",
    postReview: "İncelemeyi paylaş",
    saveLog: "Kaydı kaydet",
    saving: "Kaydediliyor…",
    deleteLog: "Kaydı sil",
  },
  rating: "Puan",
  review: {
    label: "İnceleme",
    placeholderMovie: "Bu film hakkındaki düşüncelerini paylaş...",
    placeholderSeries: "Bu dizi hakkındaki düşüncelerini paylaş...",
    containsSpoilers: "Spoiler içeriyor",
  },
  when: {
    watched: "İzlendi",
    watchedOn: "İzlenme tarihi",
    rewatch: "Tekrar izleme",
    firstWatch: "İlk izleme",
  },
  privateFields: {
    tags: "Etiketler",
    privateNote: "Özel not",
    notePlaceholder: "Bunu yalnızca sen görebilirsin.",
    addNote: "Özel not ekle",
  },
  tagInput: {
    invalid: "Etiketler en fazla {{max}} harf, rakam, boşluk, - _ veya ' olabilir.",
    full: "Kayıt başına en fazla {{max}} etiket.",
    remove: "{{tag}} etiketini kaldır",
    aria: "Etiket ekle",
    placeholderEmpty: "sinema, annemle, tekrar-izleme…",
    placeholderMore: "Etiket ekle",
  },
  closeReviewModal: "İnceleme penceresini kapat",
  deleteConfirm: {
    title: "Bu kayıt silinsin mi?",
    descriptionWithReview: "Bununla yazdığın inceleme profilinde kalır.",
    descriptionPlain: "Bu işlem geri alınamaz.",
    confirm: "Sil",
    error: "Kayıt silinemedi.",
    alsoUnwatchFilm: "İzlenmedi olarak da işaretle",
    alsoUnwatchSeries: "Diziyi ve bölümlerini de izlenmedi olarak işaretle",
    unwatchHint: "Yalnızca bu, bu yapım için son kaydınsa. Beğenin ve puanın kalır.",
  },
  errors: {
    saveFailed: "Bu kayıt şu anda kaydedilemedi.",
  },
} as const satisfies WidenStrings<typeof enMediaLogEditor>;
