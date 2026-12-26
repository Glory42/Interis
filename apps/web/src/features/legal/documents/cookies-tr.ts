import { LEGAL_CONTROLLER } from "../controller";
import type { LegalDocumentContent } from "../types";

const email = LEGAL_CONTROLLER.email;

export const cookiesTrDocument: LegalDocumentContent = {
  language: "tr",
  label: "Çerezler",
  title: "Çerez Politikası",
  description:
    "Interis'in hangi çerezleri ve tarayıcı depolamasını kullandığı, bunları neden kullandığı, ne kadar sürdüğü ve nasıl kontrol edebileceğiniz.",
  version: "1.0",
  effectiveDate: "2026-12-26",
  intro: [
    "Bu politika, Interis'in çerezleri ve benzeri tarayıcı depolamasını nasıl kullandığını açıklar. Gizlilik Politikamızı (/legal/privacy-tr; İngilizce: /legal/privacy) ve KVKK Aydınlatma Metni'ni (/legal/kvkk) tamamlar.",
    "Kısa özet: yalnızca oturumunuzu açık tutmak için kesinlikle gerekli kimlik doğrulama çerezlerini ve tarayıcıda yerel tercihleri kullanırız. Reklam çerezi, üçüncü taraf izleme veya analiz aracı kullanmayız; bu nedenle devre dışı bırakılacak bir izleme yoktur ve bugün için rıza bildirimi gerekmez. İleride isteğe bağlı çerez veya analiz ekler isek önce rızanızı ister ve bu politikayı güncelleriz.",
  ],
  sections: [
    {
      id: "cerezler-nedir",
      heading: "1. Çerezler ve tarayıcı depolaması",
      paragraphs: [
        "Çerezler, bir sitenin tarayıcınızda sakladığı ve isteklerle birlikte geri gönderdiği küçük dosyalardır. Yerel depolama ve oturum depolaması, her istekle birlikte gönderilmeyen tarayıcı taraflı anahtar-değer depolarıdır; oturum depolaması tarayıcı oturumu sona erdiğinde silinir, yerel depolama ise siz veya site temizleyene kadar kalır. Kurulabilir uygulama kabuğu için bir hizmet çalışanı (service worker) önbelleği de kullanırız; bu önbellek API yanıtlarını asla önbelleğe almaz.",
      ],
    },
    {
      id: "zorunlu-cerezler",
      heading: "2. Kesinlikle gerekli çerezler",
      paragraphs: [
        "Bu çerezler oturumunuzu açık tutar ve siteyi korur. Oturum açmayı bozmadan devre dışı bırakılamazlar.",
      ],
      bullets: [
        "interis_access_token — Interis API'si tarafından ayarlanır. İsteklerinizi doğrulamak için kullanılan kısa ömürlü imzalı erişim belirteci. HttpOnly; üretimde Secure, üretimde SameSite=None (yerel geliştirmede Lax). Varsayılan olarak 15 dakika sonra sona erer (JWT_ACCESS_TTL_SECONDS). Çerez adı dağıtım yapılandırmasıyla değiştirilebilir.",
        "interis_refresh_token — Interis API'si tarafından ayarlanır. Oturumunuzu yenilemek için kullanılan opak yenileme belirteci; veritabanımızda yalnızca özeti saklanır. HttpOnly; üretimde Secure, üretimde SameSite=None (yerel geliştirmede Lax). Varsayılan olarak 30 gün sonra sona erer (REFRESH_TOKEN_TTL_SECONDS). Silinmesi oturumunuzu kapatır.",
        "Cloudflare edge çerezleri (örneğin __cf_bm ve cf_clearance) — CDN ve güvenlik sağlayıcımız olan Cloudflare tarafından bot koruması veya güvenlik doğrulaması çalıştığında ayarlanabilir. Gerçek ziyaretçileri otomatik kötüye kullanımdan ayırmaya yardımcı olurlar; tam adları ve ömürleri Cloudflare'in ayarlarına tabidir ve değişebilir.",
      ],
    },
    {
      id: "tarayici-depolamasi",
      heading: "3. Yerel ve oturum depolaması",
      paragraphs: [
        "Interis tarayıcınızda aşağıdaki değerleri saklar. Bunların hiçbiri reklam için kullanılmaz veya üçüncü taraflarla paylaşılmaz.",
      ],
      bullets: [
        "tic-theme-id (localStorage) — seçtiğiniz görsel temayı hatırlar; sayfalar doğru renklerle açılır. Sayfa başındaki satır içi başlatma betiği de yerel depolamayı okur ve yazar; site verilerini temizleyene kadar saklanır.",
        "interis:locale (localStorage) — seçtiğiniz arayüz dilini (en veya tr) hatırlar; sayfalar o dilde açılır. Sayfa başındaki satır içi başlatma betiği de yerel depolamayı okur; site verilerini temizleyene kadar saklanır.",
        "tic-secret-theme-unlocked (localStorage) — gizli temayı bu tarayıcıda açtığınızı hatırlar; kaldırılana veya site verileri temizlenene kadar saklanır.",
        "tic-secret-theme-pending-save (localStorage) — hesabınıza eşitlenmesi gereken gizli tema açma işlemini geçici olarak kaydeder; eşitlenince veya temizlenince kaldırılır.",
        "interis:goal-reached:<userId>:<year> (localStorage) — yıllık izleme hedefinize ulaştığınızda bir kerelik akış notunu daha önce gördüğünüzü hatırlar; o tarayıcı ve yıl için saklanır.",
        "interis:review-draft:<key> (localStorage) — kaydedilmemiş bir inceleme veya not taslağını saklar; sayfayı yenilemek metninizi kaybetmenizi önler, yazdıkça güncellenir ve taslak boşaltıldığında temizlenir.",
        "interis:watch-region (localStorage) — nerede izlenir sağlayıcılarının kullanılabilirliği için bölgeyi elle seçtiğinizde bu ülke/bölgeyi hatırlar; değiştirilene veya temizlenene kadar saklanır.",
        "interis:recent-searches (localStorage) — bu tarayıcıda son sekiz arama sorgunuzu saklar; her aramada güncellenir ve son aramaları veya site verilerini temizlediğinizde silinir.",
        "interis:onboarding-taste:<userId> (sessionStorage) — ilk kullanım sırasında zevk seçimlerinizi sayfa yenilemeleri arasında korur; tarayıcı oturumu sona erdiğinde veya seçimler kaydedildiğinde temizlenir.",
        "interis:recap-banner:<userId>:<year> (localStorage) — yıllık özet bildirimini kapattığınızı hatırlar; o tarayıcı ve yıl için saklanır.",
        "interis:recap-sound (localStorage) — yıllık özet hikâyesinde sesin kapalı olup olmadığını hatırlar; değiştirilene veya temizlenene kadar saklanır.",
      ],
    },
    {
      id: "izleme-yok",
      heading: "4. Analiz, reklam veya üçüncü taraf izleme yok",
      paragraphs: [
        "Analiz betikleri, reklam pikselleri, sosyal medya düğmeleri veya üçüncü taraf izleyicileri yerleştirmeyiz ve verileri satmayız. Film afişleri ve üst verileri TMDB'nin görsel ve API altyapısından yüklenir; tarayıcınız bu görselleri alırken TMDB IP adresiniz ve tarayıcı bilgileriniz gibi normal istek bilgilerini alır. Barındırma sağlayıcılarımız Cloudflare ve Render, hizmeti sunmak ve korumak için istek üst verilerini Gizlilik Politikasında açıklandığı gibi işler.",
      ],
    },
    {
      id: "yonetim",
      heading: "5. Çerezleri ve depolamayı nasıl kontrol edersiniz",
      bullets: [
        "Çerezleri tarayıcı ayarlarınızdan engelleyebilir veya silebilirsiniz. Kimlik doğrulama çerezlerini engellemek oturum açmanızı veya oturumunuzu açık tutmanızı engeller.",
        "Yerel ve oturum depolamasını (tarayıcı ayarlarında genellikle Site verileri veya Depolama altında) temizleyerek tercihleri, taslakları ve son aramaları silebilirsiniz. Bu aynı zamanda temayı ve kapatılmış bildirimleri sıfırlar.",
        "Çoğu tarayıcı kapandığında oturum verilerini temizleyen bir gizli/incognito mod sunar; interis.gorkemkaryol.dev için tüm site verilerini istediğiniz zaman temizleyebilirsiniz.",
        "İzleme çerezleri kullanmadığımız için işlenecek bir devre dışı bırakma bağlantısı veya Global Privacy Control sinyali yoktur; tarayıcı depolaması silme işlemlerine uyarız.",
      ],
    },
    {
      id: "degisiklikler-iletisim",
      heading: "6. Değişiklikler ve iletişim",
      paragraphs: [
        `Çerezlerin veya tarayıcı depolamasının işleyişini değiştirmeden önce bu politikayı yeni bir sürüm ve yürürlük tarihiyle güncelleriz. Bu politikayla ilgili sorularınızı ${email} adresine gönderebilirsiniz.`,
        `Veri sorumlusu: ${LEGAL_CONTROLLER.name}, ${LEGAL_CONTROLLER.tr.capacity}, ${LEGAL_CONTROLLER.tr.jurisdiction}.`,
      ],
    },
  ],
  related: [
    { id: "privacy", note: "İngilizce sürüm" },
    { id: "cookies", note: "İngilizce sürüm" },
    { id: "privacy-tr", note: "Gizlilik Politikası" },
    { id: "kvkk", note: "KVKK Aydınlatma Metni" },
    { id: "terms", note: "İngilizce sürüm" },
    { id: "terms-tr", note: "Hizmet Koşulları" },
  ],
};
