import { LEGAL_CONTROLLER } from "../controller";
import type { LegalDocumentContent } from "../types";

const email = LEGAL_CONTROLLER.email;
const site = LEGAL_CONTROLLER.site;

export const kvkkDocument: LegalDocumentContent = {
  language: "tr",
  label: "KVKK",
  title: "KVKK Aydınlatma Metni",
  description:
    "6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında veri sorumlusu, işlenen veriler, amaçlar, hukuki sebepler, aktarım, saklama ve haklarınıza ilişkin bilgilendirme.",
  version: "1.3",
  effectiveDate: "2026-12-26",
  intro: [
    `Bu aydınlatma metni, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun ("KVKK") 10. maddesi kapsamında, ${site} adresinde sunulan Interis hizmetini işleten veri sorumlusu tarafından hazırlanmıştır. İngilizce gizlilik politikamıza /legal/privacy, Türkçe gizlilik politikamıza /legal/privacy-tr adresinden ulaşabilirsiniz.`,
    "Interis'i kullanarak veya hesap oluşturarak bu metinde açıklanan kişisel veri işleme faaliyetlerinden haberdar olursunuz. Sorularınız ve KVKK kapsamındaki talepleriniz için bize e-posta ile ulaşabilirsiniz.",
    "Hizmet Koşulları'nın Türkçe sürümü /legal/terms-tr, Çerez Politikası'nın Türkçe sürümü /legal/cookies-tr adresinde yer alır.",
  ],
  sections: [
    {
      id: "veri-sorumlusu",
      heading: "1. Veri sorumlusu",
      paragraphs: [
        `Veri sorumlusu: ${LEGAL_CONTROLLER.name} (${LEGAL_CONTROLLER.tr.capacity}), ${LEGAL_CONTROLLER.tr.jurisdiction}.`,
        `İletişim: ${email}. Yazılı talebiniz üzerine tebligat adresi e-posta ile paylaşılır.`,
      ],
    },
    {
      id: "islenen-veriler",
      heading: "2. İşlenen kişisel veriler",
      paragraphs: [
        "Aşağıdaki kişisel veri kategorileri, hizmeti sunmak için gerekli olan ölçüde işlenir:",
      ],
      bullets: [
        "Kimlik ve iletişim verileri: kullanıcı adı, görünen ad, e-posta adresi, parola özeti (hash) ve hesap kurtarma için güvenlik sorusu ve yanıtının özeti.",
        "Profil verileri: biyografi, isteğe bağlı olarak girilen konum metni, profil resmi (avatar), favori türler, isteğe bağlı sosyal bağlantılar (eklemeyi seçtiğiniz platform kullanıcı adları veya profil bağlantıları), seçilen arayüz dili, tema tercihi, en iyi seçimler ve ilk kullanım (onboarding) durumu. Biyografi, konum, avatar, sosyal bağlantılar ve profil içerikleri herkese açık profil sayfanızda görünür; sosyal bağlantılar kontrolümüz dışındaki harici platformlara yönlendirir.",
        "Günlük ve içerik verileri: izleme günlüğü kayıtları (izleme tarihi, puan, tekrar izleme, etiketler, isteğe bağlı özel not), incelemeler, yorumlar, gönderiler, listeler ve liste girdileri, izleme hedefleri, sezon/bölüm ilerlemesi, beğeniler, izleme listesi ve diğer etkileşimler.",
        "Sosyal veriler: takip edilen ve takipçi hesaplar, etkinlik akışı kayıtları, engelleme ve susturma kayıtları, bildirim kutusu kayıtları.",
        "Bildirim verileri: tarayıcı bildirimlerini açtığınızda abonelik uç noktası, şifreleme anahtarları, tarayıcı kullanıcı aracısı (user-agent), teslimat durumu ve bildirim kategori tercihleri.",
        "Teknik ve güvenlik verileri: oturum kayıtları (yenileme belirteci özeti, IP adresi, kullanıcı aracısı, süre sonu ve iptal zamanları), bellekte tutulan hız sınırı sayaçları ve IP adresi, zaman damgası, hata bilgisi gibi istek kayıtlarını içerebilen sunucu günlükleri.",
        "Moderasyon verileri: bildirdiğiniz veya içeriğinizle ilgili raporlar (rapor edilen içeriğin anlık görüntüsü, neden, açıklama, çözüm notları dahil) ve moderasyon işlemlerine ilişkin yönetici denetim kayıtları.",
        "İletişim verileri: destek, gizlilik talepleri veya güvenlik bildirimleri için bize gönderdiğiniz mesajlar.",
      ],
    },
    {
      id: "amaclar",
      heading: "3. İşleme amaçları",
      bullets: [
        "Interis hizmetini sunmak: hesap oluşturma, oturum açma, günlük/inceleme/liste/takip/akış/bildirim özelliklerini çalıştırma ve herkese açık profilinizi gösterme.",
        "Hesap ve hizmet güvenliğini sağlamak: oturum yönetimi, yeniden kullanılan belirteçlerin tespiti, hız sınırlama, kötüye kullanımın önlenmesi, özel notların korunması ve yönetici işlemlerinin denetlenmesi.",
        "Talep ettiğiniz bildirimleri göndermek (tarayıcı bildirimleri).",
        "İçerik bildirimlerini incelemek, Hizmet Koşulları'nı uygulamak, güvenliği sağlamak ve hukuki hakları tesis etmek ya da savunmak.",
        "Yasal yükümlülükleri yerine getirmek ve yetkili makamların hukuka uygun taleplerini yanıtlamak.",
        "Destek ve gizlilik taleplerini yanıtlamak.",
      ],
    },
    {
      id: "hukuki-sebepler",
      heading: "4. Hukuki sebepler",
      paragraphs: ["KVKK'nın 5. maddesi kapsamında kişisel verileriniz aşağıdaki hukuki sebeplere dayanılarak işlenir:"],
      bullets: [
        "Sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması (KVKK m. 5/2-c): hesap, profil, günlük, inceleme, liste, sosyal özellikler ve herkese açık profil gibi hizmetin temel işlevleri.",
        "Meşru menfaat (KVKK m. 5/2-f): güvenlik, kötüye kullanımın önlenmesi, moderasyon, hata ayıklama ve hukuki hakların korunması; bu menfaatler temel hak ve özgürlüklerinize zarar vermeyecek şekilde dengelenir.",
        "Hukuki yükümlülüğün yerine getirilmesi (KVKK m. 5/2-ç): yasal taleplere yanıt ve zorunlu kayıtlar.",
        "Açık rıza (KVKK m. 5/1): tarayıcı bildirimleri gibi isteğe bağlı işlemler. Bildirim rızanızı istediğiniz zaman ayarlardan veya tarayıcınızdan geri alabilirsiniz.",
      ],
    },
    {
      id: "aktarim",
      heading: "5. Aktarım ve alıcılar",
      paragraphs: [
        "Kişisel verileriniz satılmaz, reklam amacıyla paylaşılmaz ve yapay zekâ modeli eğitimi için kullanılmaz. Hizmeti sunmak için aşağıdaki hizmet sağlayıcılardan (veri işleyicilerden) yararlanırız:",
      ],
      bullets: [
        "Neon — yönetilen PostgreSQL veritabanı barındırma; yukarıda açıklanan tüm uygulama verilerini saklar.",
        "Render — Interis API'sini barındırır; API isteklerini işler ve IP adresi ile hata bilgilerini içerebilen istek günlüklerini tutabilir.",
        "Cloudflare — web uygulaması ve dokümantasyon barındırma, CDN/edge güvenliği ve bot koruması sağlar; yüklenen avatar görsellerini R2 nesne depolamasında saklar.",
        "TMDB — film ve dizi üst verileri ile görselleri sağlar; arama sorguları, başlık/kişi kimlikleri, izleme bölgesi kodu ve istenen içerik dili gönderilir, hesap kimlikleriniz gönderilmez.",
        "Web Push hizmetleri — tarayıcınıza bağlı bildirim sağlayıcıları (örneğin Google, Mozilla, Apple veya Microsoft), açtığınız abonelik üzerinden bildirimleri cihazınıza iletir.",
      ],
    },
    {
      id: "yurt-disina-aktarim",
      heading: "6. Yurt dışına aktarım",
      paragraphs: [
        "Hizmet sağlayıcılarımızın altyapıları yurt dışında (örneğin Amerika Birleşik Devletleri'nde) bulunabilir. Bu nedenle kişisel verileriniz KVKK'nın 9. maddesi kapsamında yurt dışına aktarılabilir. Aktarım, KVKK'nın öngördüğü uygun güvencelerin (sağlayıcıların veri işleme şartları ve standart sözleşme hükümleri dahil) sağlanması suretiyle yapılır; sağlayıcı şartları netleştikçe kayıtlarımızı güncelleriz. Kullanılan güvenceler hakkında bizden bilgi alabilirsiniz.",
      ],
    },
    {
      id: "saklama",
      heading: "7. Saklama ve silme",
      bullets: [
        "Hesap, profil ve içerik verileri: hesabınız var olduğu sürece saklanır. Ayarlar → Hesap silme üzerinden hesabınızı sildiğinizde hesap kaydınız, ilgili içerikleriniz ve yüklediğiniz avatarlar silinir; oturumlarınız iptal edilir.",
        "Oturumlar: erişim belirteçleri varsayılan olarak 15 dakika, yenileme oturumları 30 gün sonra sona erer; iptal edilen oturumlar derhâl geçersiz olur.",
        "Bildirim abonelikleri: bildirimleri kapatana veya hesabınızı silene kadar saklanır.",
        "Moderasyon raporları, çözüm notları ve yönetici denetim kayıtları: raporları sonuçlandırmak, kullanıcıları korumak ve hukuki hakları tesis etmek ya da savunmak için gerekli olduğu sürece saklanır. Bazı denetim kayıtları, hesap silindikten sonra işlemi yapan yöneticinin kullanıcı adını koruyabilir.",
        "Sunucu günlükleri ve sağlayıcı yedekleri: barındırma, veritabanı ve CDN sağlayıcılarımızın belirlediği süreler boyunca saklanır; yedek kopyaları sağlayıcının yedekleme döngüsünden çıkana kadar mevcut olabilir.",
        "Destek ve gizlilik yazışmaları: talebinizi sonuçlandırmak ve yasal yükümlülükleri yerine getirmek için gerekli olduğu sürece saklanır.",
      ],
    },
    {
      id: "haklar",
      heading: "8. KVKK kapsamındaki haklarınız",
      paragraphs: ["KVKK'nın 11. maddesi uyarınca aşağıdaki haklara sahipsiniz:"],
      bullets: [
        "Kişisel verilerinizin işlenip işlenmediğini öğrenme.",
        "İşlenmişse buna ilişkin bilgi talep etme.",
        "İşlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme.",
        "Yurt içinde veya yurt dışında kişisel verilerin aktarıldığı üçüncü kişileri bilme.",
        "Eksik veya yanlış işlenmiş kişisel verilerin düzeltilmesini isteme.",
        "Kanundaki şartlar çerçevesinde kişisel verilerin silinmesini veya yok edilmesini isteme.",
        "Düzeltme, silme veya yok etme işlemlerinin, verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme.",
        "İşlenen verilerin münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize çıkan bir sonucun ortaya çıkmasına itiraz etme.",
        "Kişisel verilerin kanuna aykırı işlenmesi sebebiyle zarara uğramanız hâlinde zararın giderilmesini talep etme.",
      ],
    },
    {
      id: "basvuru",
      heading: "9. Başvuru yöntemi",
      paragraphs: [
        `Taleplerinizi ${email} adresine "KVKK Talebi" konu başlığıyla iletebilirsiniz. Talebinizi doğrulamak için sizden ek bilgi isteyebiliriz; parolanızı veya güvenlik yanıtınızı asla istemeyiz. Talepleriniz en geç 30 gün içinde ücretsiz olarak yanıtlanır; işlemin ayrıca bir maliyet gerektirmesi hâlinde KVKK'nın 13. maddesindeki ücret tarifesi uygulanabilir.`,
        "Bazı haklarınızı doğrudan uygulama içinden kullanabilirsiniz: profil ve hesap bilgilerinizi Ayarlar'dan güncelleyebilir, günlük verilerinizi Ayarlar → Verileriniz bölümünden CSV olarak indirebilir ve hesabınızı Ayarlar → Hesap silme bölümünden silebilirsiniz. Talebinizden memnun kalmazsanız Kişisel Verileri Koruma Kurulu'na şikâyette bulunabilirsiniz.",
      ],
    },
    {
      id: "cerezler",
      heading: "10. Çerezler ve tarayıcı depolaması",
      paragraphs: [
        "Yalnızca oturumunuzu açık tutmak için zorunlu kimlik doğrulama çerezlerini kullanırız. Reklam çerezi, üçüncü taraf izleme veya analiz aracı kullanmayız. Tercihler, taslaklar ve son aramalar için tarayıcınızın yerel veya oturum depolamasını kullanırız. Ayrıntılı liste için Çerez Politikamıza (/legal/cookies-tr; İngilizce: /legal/cookies) bakabilirsiniz.",
      ],
    },
    {
      id: "cocuklar",
      heading: "11. Çocukların verileri",
      paragraphs: [
        "Interis 16 yaşından küçük çocuklara yönelik değildir. 16-18 yaş aralığındaysanız ebeveyn veya vasi izninizle kullanmalısınız. 16 yaşından küçük bir kişiye ait hesap tespit etmemiz hâlinde hesabı ve ilgili verileri sileriz. Böyle bir durumu bize bildirebilirsiniz.",
      ],
    },
    {
      id: "guvenlik-degisiklik",
      heading: "12. Güvenlik, değişiklikler ve iletişim",
      paragraphs: [
        "Kişisel verilerinizi aktarımda HTTPS, parola ve güvenlik yanıtlarında argon2id özetleme, yenileme belirteçlerinde özetleme, httpOnly çerezler, hız sınırlama, yalnızca sahibine döndürülen özel notlar ve yönetici denetim kaydı ile koruruz. Hiçbir yöntem tamamen güvenli değildir; verilerinizi etkileyen bir ihlal fark ettiğimizde gerekli önlemleri alır ve yasaların öngördüğü bildirimleri yaparız.",
        `Bu metni hizmet değiştikçe güncelleyebiliriz; sürüm ve yürürlük tarihi sayfanın başında yer alır, önemli değişiklikler sitede veya uygun olduğunda e-posta ile duyurulur. Sorularınız için: ${LEGAL_CONTROLLER.name} — ${email}.`,
      ],
    },
  ],
  related: [
    { id: "privacy", note: "Privacy Policy (English)" },
    { id: "privacy-tr", note: "Gizlilik Politikası (Türkçe)" },
    { id: "cookies", note: "Cookies and browser storage" },
    { id: "cookies-tr", note: "Çerez Politikası (Türkçe)" },
    { id: "terms", note: "Terms of Service" },
    { id: "terms-tr", note: "Hizmet Koşulları (Türkçe)" },
  ],
};
