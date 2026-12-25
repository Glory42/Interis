import type { FilmKey } from "./catalog-films-data";
import type { SeriesKey } from "./catalog-series-data";

export type SeedTranslation = {
  title: string;
  overview: string;
  tagline: string | null;
};

// Deliberately partial: the remaining seeded titles stay untranslated so the
// fallback notice can be exercised locally. `perfect-days` and `severance`
// are the documented untranslated examples.
export const FILM_TRANSLATIONS: Partial<Record<FilmKey, SeedTranslation>> = {
  inception: {
    title: "Başlangıç",
    overview:
      "Rüya paylaşımı teknolojisiyle şirket sırlarını çalan bir hırsız, hedefin zihnine bir fikir yerleştirme göreviyle karşı karşıya kalır.",
    tagline: "Zihniniz, suç mahallinizdir.",
  },
  interstellar: {
    title: "Yıldızlararası",
    overview:
      "Dünya'nın kaynakları tükenirken eski bir pilot, insanlığa yeni bir yuva bulmak için bir solucan deliğinden geçen ekibe katılır.",
    tagline: "İnsanlık Dünya'da doğdu. Burada ölmek için değil.",
  },
  parasite: {
    title: "Parazit",
    overview:
      "Zorlukla geçinen Ki-taek ailesi, varlıklı Park ailesinin evine sızmayı başarır; ta ki gizli bir sır düzenlerini alt üst edene kadar.",
    tagline: "Sanki buranın sahibiymiş gibi davran.",
  },
  "spirited-away": {
    title: "Ruhların Kaçışı",
    overview:
      "Küçük bir kız ruhların dünyasına sürüklenir ve ebeveynlerini lanetten kurtarmak için onlara hizmet eden bir hamamda çalışmak zorunda kalır.",
    tagline: "Tünel Chihiro'yu gizemli bir kasabaya götürdü.",
  },
  "grand-budapest": {
    title: "Büyük Budapeşte Oteli",
    overview:
      "Efsanevi bir konsiyerj ve lobi görevlisi, paha biçilmez bir tablonun çalınması ve bir aile serveti kavgasının içine sürüklenir.",
    tagline: "Evden çıkmadan mükemmel bir tatil.",
  },
  arrival: {
    title: "Geliş",
    overview:
      "Bir dilbilimci, dünyalı olmayan ziyaretçilerle iletişim kurmak üzere görevlendirilir ve dilin zamanın algılanışını değiştirebileceğini keşfeder.",
    tagline: "Neden buradalar?",
  },
};

export const SERIES_TRANSLATIONS: Partial<Record<SeriesKey, SeedTranslation>> = {
  "breaking-bad": {
    title: "Breaking Bad",
    overview:
      "Kansere yakalanan bir kimya öğretmeni, ailesini ve eski öğrencisini peşinden sürükleyerek metamfetamin üretimine başlar.",
    tagline: "Denklemi değiştir.",
  },
  dark: {
    title: "Dark",
    overview:
      "Küçük bir Alman kasabasında iki çocuk kaybolunca dört aile, nesilleri aşan bir zaman yolculuğu gizemini çözer.",
    tagline: "Her şey birbiriyle bağlantılıdır.",
  },
  "the-bear": {
    title: "Ayı",
    overview:
      "Seçkin bir şef, ölen kardeşinin Chicago'daki kaotik sandviç dükkânını işletmek ve geride bıraktığı ailesiyle yüzleşmek için memleketine döner.",
    tagline: "Her saniye önemlidir.",
  },
};
