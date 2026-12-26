import type { WidenStrings } from "../types";
import type { enAuth } from "../en/auth";

export const trAuth = {
  shell: {
    steps: {
      signIn: "Giriş yap",
      join: "Katıl",
      recover: "Kurtar",
    },
    header: "Interis · Makara {{number}} · {{label}}",
    trending: "Popüler · {{week}}",
    accountStepsAria: "Hesap adımları",
    loggedNotFiltered: "Kaydedildi, filtrelenmedi.",
  },
  login: {
    title: "Kaldığın yerden devam et.",
    subtitle: "Üye olduğun e-postayla giriş yap.",
    newHere: "Yeni misin? ",
    startDiary: "Bir günlük başlat",
    email: "E-posta",
    password: "Şifre",
    forgot: "Unuttun mu?",
    mismatch: "Bu e-posta ve şifre eşleşmiyor. ",
    recover: "Şifreni kurtar",
    submit: "Giriş yap",
    submitting: "Giriş yapılıyor…",
  },
  register: {
    title: "Günlüğünü başlat.",
    subtitle: "Bir kullanıcı adı seç; profilin hemen hazır olacak.",
    haveOne: "Zaten var mı? ",
    signIn: "Giriş yap",
    username: "Kullanıcı adı",
    email: "E-posta",
    password: "Şifre",
    submit: "Hesap oluştur",
    submitting: "Hesap oluşturuluyor…",
    reserved: "\"{{username}}\" ayrılmış bir ad. Başka bir tane dene.",
    emailInvalid: "Bu geçerli bir e-posta adresine benzemiyor.",
    validation: {
      usernameLength: "Kullanıcı adı {{min}}-{{max}} karakter olmalı.",
      usernameChars:
        "Kullanıcı adı yalnızca küçük harf, rakam ve alt çizgi içerebilir.",
      usernameReserved: "Bu kullanıcı adı ayrılmış. Başka bir tane seç.",
    },
  },
  forgot: {
    title: "Tekrar içeri gir.",
    subtitle:
      "Interis sıfırlama e-postası göndermez. Kurtarma sorun geri dönmenin yolu.",
    remembered: "Hatırladın mı? ",
    signIn: "Giriş yap",
    step: "Adım {{step}} / 3",
    updatedTitle: "Şifre güncellendi",
    updatedBody:
      "Her yerden çıkış yapıldı. Yeni şifrenle giriş yapabilirsin.",
    goSignIn: "Girişe git",
    changeEmailAria: "E-postayı değiştir",
    change: "değiştir",
    yourQuestion: "Sorun",
    answer: "Yanıt",
    newPassword: "Yeni şifre",
    updating: "Güncelleniyor…",
    setPassword: "Yeni şifreyi kaydet",
    signsOutEverywhere: "Bu işlem tüm cihazlardan çıkış yapar.",
    email: "E-posta",
    lookingUp: "Aranıyor…",
    continue: "Devam et",
  },
  setupQuestion: {
    head: {
      title: "Güvenlik sorusu · Interis",
      description:
        "Hesabına geri dönebilmek için yalnızca senin yanıtlayabileceğin bir kurtarma sorusu belirle.",
    },
    routeError: {
      title: "Güvenlik sorusu kurulumu kullanılamıyor",
    },
    title: "Yalnızca senin yanıtlayabileceğin bir soru belirle.",
    subtitle:
      "Interis sıfırlama e-postası göndermez. Şifreni unutursan bu soru sayesinde hesabına geri dönebilirsin.",
    pickOne: "Birini seç veya kendin yaz",
    prompts: {
      firstCinemaChip: "Sinemada ilk film?",
      firstCinemaQuestion: "Sinemada izlediğin ilk film hangisiydi?",
      mostRewatchedChip: "En çok tekrar izlenen film?",
      mostRewatchedQuestion: "Hangi filmi en çok tekrar izledin?",
      streetChip: "Büyüdüğün sokak?",
      streetQuestion: "Hangi sokakta büyüdün?",
    },
    questionLabel: "Sorun",
    answerLabel: "Yanıtın",
    answerHint:
      "Büyük-küçük harf ve baştaki/sondaki boşluklar daha sonra yanıtlarken önemli değildir.",
    submit: "Kaydet ve günlüğümü aç",
    saving: "Kaydediliyor…",
    pageHeader: "Interis · Son bir adım",
  },
  legalConsent: {
    checkbox: "En az 16 yaşındayım ve Hizmet Koşulları'nı kabul ediyorum.",
    readOur: "Okuyun: ",
    and: " ve ",
    period: ".",
  },
  fields: {
    show: "Göster",
    hide: "Gizle",
    showAria: "{{label}} alanını göster",
    hideAria: "{{label}} alanını gizle",
    lengthRemaining: "{{length}} / {{max}} · {{remaining}} eksik",
    lengthOk: "{{length}} / {{max}} · tamam",
  },
  errors: {
    unexpected: "Beklenmeyen bir hata oluştu. Lütfen tekrar dene.",
  },
} as const satisfies WidenStrings<typeof enAuth>;
