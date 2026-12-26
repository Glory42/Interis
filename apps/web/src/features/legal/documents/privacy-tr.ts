import { LEGAL_CONTROLLER } from "../controller";
import type { LegalDocumentContent } from "../types";

const email = LEGAL_CONTROLLER.email;
const site = LEGAL_CONTROLLER.site;

export const privacyTrDocument: LegalDocumentContent = {
  language: "tr",
  label: "Gizlilik",
  title: "Gizlilik Politikası",
  description:
    "Interis'in hangi kişisel verileri işlediği, bunları neden işlediği, kimlerle paylaştığı ve sahip olduğunuz seçimler ile haklar.",
  version: "1.0",
  effectiveDate: "2026-12-26",
  intro: [
    `Interis (${site}), merkezi ${LEGAL_CONTROLLER.tr.jurisdiction} olan ${LEGAL_CONTROLLER.name} (${LEGAL_CONTROLLER.tr.capacity}) tarafından işletilen sosyal bir film ve dizi günlüğüdür. Bu politikada açıklanan kişisel veriler bakımından veri sorumlusuyuz.`,
    `Bu politika kişisel verilerinizi nasıl işlediğimizi açıklar; AB/Birleşik Krallık GDPR'ının şeffaflık beklentileri ile 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamındaki şeffaflık yükümlülüklerini karşılamak üzere yazılmıştır. Bu politikanın İngilizce sürümü /legal/privacy adresinde, KVKK Aydınlatma Metni ise /legal/kvkk adresinde yer alır. Sorularınız için veya bir hakkınızı kullanmak için ${email} adresine e-posta gönderebilirsiniz.`,
  ],
  sections: [
    {
      id: "topladigimiz-veriler",
      heading: "1. Topladığımız veriler",
      paragraphs: [
        "Yalnızca hizmeti sunmak için gerekli verileri toplarız. Bunların çoğunu hesap oluştururken ve Interis'i kullanırken doğrudan siz sağlarsınız:",
      ],
      bullets: [
        "Hesap verileri: kullanıcı adı, görünen ad, e-posta adresi, parola özeti (hash) ve hesap kurtarma için kullanılan güvenlik sorusu ile yanıtının özeti.",
        "Profil verileri: biyografi, isteğe bağlı konum metni, avatar görseli, favori türler, isteğe bağlı sosyal bağlantılar (eklemeyi seçtiğiniz platform kullanıcı adları veya profil URL'leri), seçilen arayüz dili, seçilen tema, en iyi seçimler ve ilk kullanım (onboarding) durumu. Biyografi, konum, avatar, sosyal bağlantılar ve kaydettiğiniz profil içerikleri aksi belirtilmedikçe herkese açık profilinizde görünür; sosyal bağlantılar kontrolümüz dışındaki harici platformları açar.",
        "Günlük ve içerik verileri: günlük kayıtları (izleme tarihi, puan, tekrar izleme işareti, etiketler, isteğe bağlı özel not), incelemeler, yorumlar, gönderiler, listeler ve liste girdileri, izleme hedefleri, sezon/bölüm ilerlemesi, beğeniler, izleme listesi öğeleri ve diğer etkileşimler.",
        "Sosyal veriler: takip ettikleriniz ve sizi takip edenler, etkinlik akışı kayıtları, engelleme ve susturma kayıtları ve bildirim kutusu kayıtları.",
        "Bildirim verileri: tarayıcı bildirimlerini açarsanız abonelik uç noktası, şifreleme anahtarları, tarayıcı kullanıcı aracısı (user-agent) metni, teslimat durumu ve bildirim kategori tercihlerinizi saklarız.",
        "Teknik ve güvenlik verileri: kimlik doğrulama oturum kayıtları (yenileme belirteci özetleri, IP adresi, kullanıcı aracısı, sona erme ve iptal zamanları), bellekte işlenen hız sınırı sayaçları ve IP adresi, zaman damgası, hata bilgileri gibi istek üst verilerini içerebilen sunucu günlükleri.",
        "Moderasyon verileri: gönderdiğiniz veya içeriğinizle ilgili raporlar (raporlanan içeriğin anlık görüntüsü, neden, ayrıntılar ve çözüm notları dahil) ve moderasyon işlemlerine ilişkin yönetici denetim kayıtları.",
        "İletişim verileri: destek, gizlilik talepleri veya güvenlik bildirimleri için bize gönderdiğiniz e-postalar veya mesajlar.",
      ],
    },
    {
      id: "nasil-kullaniyoruz",
      heading: "2. Verileri nasıl ve neden kullanıyoruz",
      paragraphs: [
        "Kişisel verileri aşağıdaki amaçlarla işleriz; her amaç GDPR'ın 6. maddesi ve KVKK'nın 5. maddesindeki hukuki sebeplerle eşleştirilmiştir:",
      ],
      bullets: [
        "Interis'i sunmak ve işletmek (hesabınızı oluşturmak, oturum açmanızı sağlamak; günlük, inceleme, liste, takip, akış, bildirim ve herkese açık profilinizi saklamak ve göstermek): sizinle kurduğumuz sözleşmenin ifası (GDPR m. 6(1)(b); KVKK m. 5(2)(c)).",
        "Açtığınız tarayıcı bildirimlerini göndermek: açık rızanız (GDPR m. 6(1)(a); KVKK m. 5(1)); bu rızayı bildirim ayarlarından veya tarayıcı ayarlarınızdan istediğiniz zaman geri alabilirsiniz.",
        "Hesapları ve hizmeti güvenli tutmak (oturum yönetimi, belirtecin yeniden kullanımının tespiti, hız sınırlama, kötüye kullanımın tespiti, özel notların korunması, yönetici denetim kaydı): güvenli bir hizmet işletmedeki meşru menfaatimiz (GDPR m. 6(1)(f); KVKK m. 5(2)(f)) ve hizmeti sunmak için gerekli olduğu ölçüde sözleşmenin ifası.",
        "Raporları ele almak, Hizmet Koşulları'nı uygulamak, kötüye kullanımı önlemek ve hukuki talepleri tesis etmek veya savunmak: meşru menfaatimiz (GDPR m. 6(1)(f); KVKK m. 5(2)(f)).",
        "Hukuki yükümlülükleri yerine getirmek ve hukuka uygun talepleri yanıtlamak: hukuki yükümlülük (GDPR m. 6(1)(c); KVKK m. 5(2)(ç)).",
        "Destek ve gizlilik taleplerini yanıtlamak: sözleşmenin ifası ve size yanıt vermedeki meşru menfaatimiz.",
      ],
    },
    {
      id: "kamuya-acik-bilgiler",
      heading: "3. Kamuya açık bilgiler ve herkese açık API",
      paragraphs: [
        "Interis sosyal bir günlüktür: kullanıcı adınız, profil bilgileriniz (eklediğiniz sosyal bağlantılar dahil), günlük kayıtlarınız, incelemeleriniz, yorumlarınız, herkese açık listeleriniz, beğenileriniz, izleme listeniz ve en iyi seçimleriniz diğer kullanıcılar tarafından ve herkese açık olduğunda siteyi ziyaret eden herkes tarafından görülebilir. Ayrıca herkese açık profil verilerini, widget'lar ve harici sitelerin kullandığı salt okunur bir herkese açık API aracılığıyla sunarız.",
        "Özel listeler, özel notlar ve hesap ayarları herkese açık profilinizde veya herkese açık API'de gösterilmez. Kamuya açık bilgiler arama motorları ve başka kişiler tarafından kopyalanabilir veya dizinlenebilir; herkese açık alanlarda kişisel bilgi paylaşmadan önce iyi düşünün. Serbest metin alanlarına hassas bilgiler (örneğin sağlık, din, etnik köken, siyasi görüş, cinsel yönelim veya biyometrik veri) yazmayın.",
      ],
    },
    {
      id: "cerezler",
      heading: "4. Çerezler ve tarayıcı depolaması",
      paragraphs: [
        "Oturumunuzu açık tutmak için yalnızca kesinlikle gerekli kimlik doğrulama çerezlerini kullanırız. Reklam çerezleri, üçüncü taraf izleme veya analiz araçları kullanmayız. Tarayıcınızdaki yerel ve oturum depolaması tercihleri, taslakları ve son aramaları hatırlar.",
        "Çerezlerin ve depolama anahtarlarının tam listesi, amaçları ve ömürleri Çerez Politikamızda (/legal/cookies-tr; İngilizce: /legal/cookies) yer alır.",
      ],
    },
    {
      id: "paylasim",
      heading: "5. Paylaşım ve alıcılar",
      paragraphs: [
        "Kişisel verileri satmayız, reklamcılarla paylaşmayız veya yapay zekâ modellerini eğitmek için kullanmayız. Bizim adımıza ve kendi şartlarına göre veri işleyen hizmet sağlayıcılardan (veri işleyicilerden) yararlanırız:",
      ],
      bullets: [
        "Neon — yönetilen PostgreSQL veritabanı barındırma. Yukarıda açıklanan tüm uygulama verilerini saklar.",
        "Render — Interis API'sini barındırır. API isteklerini işler ve IP adresleri ile hata üst verilerini içerebilen istek günlüklerini tutabilir.",
        "Cloudflare — web uygulamasını ve dokümantasyonu barındırır, CDN/edge güvenliği ve bot koruması sağlar ve yüklenen avatar görsellerini R2 nesne depolamasında saklar.",
        "TMDB — film ve dizi üst verileri ile görsellerini sağlar. Interis arama sorguları, başlık/kişi tanımlayıcıları, izleme bölgesi kodu ve istenen içerik dilini gönderir; hesap tanımlayıcılarınızı göndermeyiz.",
        "Web Push hizmetleri — tarayıcı bildirim sağlayıcıları (tarayıcınıza göre örneğin Google, Mozilla, Apple veya Microsoft), açtığınız aboneliği kullanarak bildirimleri cihazınıza iletir.",
      ],
    },
    {
      id: "yurt-disina-aktarim",
      heading: "6. Yurt dışına aktarımlar",
      paragraphs: [
        "Hizmet sağlayıcılarımız, altyapılarının bulunduğu Amerika Birleşik Devletleri dahil olmak üzere ülkeniz dışında kişisel verileri işleyebilir. Veri koruma hukuku yurt dışı aktarımlar için güvence öngördüğünde sağlayıcılarımızın sağladığı veri işleme şartlarına ve uygulanabilir olduğunda standart sözleşme hükümlerine dayanırız. KVKK kapsamındaki aktarımlar için 9. maddede öngörülen güvenceleri kullanmayı amaçlar; sağlayıcı şartları netleştikçe kayıtlarımızı güncelleriz. Kullanılan güvenceler hakkında bilgi için bizimle iletişime geçebilirsiniz.",
      ],
    },
    {
      id: "saklama",
      heading: "7. Verileri ne kadar süre saklıyoruz",
      bullets: [
        "Hesap, profil ve içerik verileri: hesabınız var olduğu sürece saklanır. Hesabınızı istediğiniz zaman Ayarlar → Hesap silme bölümünden silebilirsiniz; bu durumda hesap kaydınızı, ilgili içeriklerinizi ve yüklediğiniz avatarları siler ve oturumlarınızı iptal ederiz.",
        "Oturumlar: erişim belirteçleri 15 dakika, yenileme oturumları varsayılan olarak 30 gün sonra sona erer; iptal edilen oturumlar derhâl geçersiz olur.",
        "Bildirim abonelikleri: bildirimleri kapatana veya hesabınızı silene kadar saklanır.",
        "Moderasyon raporları, çözüm notları ve yönetici denetim kayıtları: raporları ele almak, kullanıcıları korumak ve hukuki talepleri tesis etmek ya da savunmak için gerekli olduğu sürece saklanır. Bazı denetim kayıtları, hesap silindikten sonra işlemi yapan kişinin kullanıcı adını korur.",
        "Sunucu günlükleri ve sağlayıcı yedekleri: barındırma, veritabanı ve CDN sağlayıcılarımızın belirlediği süreler boyunca saklanır. Yedek kopyaları sağlayıcının yedekleme döngüsünden çıkana kadar mevcut olabilir.",
        "Gizlilik ve destek yazışmaları: yalnızca talebi sonuçlandırmak ve yasal yükümlülükleri yerine getirmek için gerekli olduğu sürece saklanır.",
      ],
    },
    {
      id: "guvenlik",
      heading: "8. Güvenlik",
      paragraphs: [
        "Kişisel verileri aktarımda HTTPS, parolalar ve güvenlik yanıtları için argon2id özetleme, özetlenmiş yenileme belirteçleri, httpOnly çerezler, hız sınırlama, yalnızca sahibine döndürülen özel notlar ve moderasyon işlemlerine ilişkin yönetici denetim kaydı ile koruruz. Hiçbir aktarım veya depolama yöntemi tamamen güvenli değildir; verilerinizi etkileyen bir ihlal öğrenirsek bunu sınırlamak için adımlar atar ve yasaların gerektirdiği durumlarda sizi ve yetkili makamları bilgilendiririz.",
      ],
    },
    {
      id: "haklariniz",
      heading: "9. Haklarınız",
      paragraphs: [
        "Yaşadığınız yere bağlı olarak kişisel verilerinize erişme; bunların bir kopyasını alma; yanlış verileri düzeltme; verileri silme; belirli işleme faaliyetlerini kısıtlama veya bunlara itiraz etme; sağladığınız verileri taşınabilir bir biçimde alma; rızanızı geri alma (örneğin tarayıcı bildirimleri için) ve bir veri koruma makamına şikâyette bulunma haklarına sahip olabilirsiniz. KVKK kapsamında ayrıca 11. maddede listelenen haklara sahipsiniz; bu haklar Türkçe aydınlatma metninde yer alır.",
        "Profil ve hesap verilerinizi Ayarlar bölümünden güncelleyebilir, günlük verilerinizi Ayarlar → Verileriniz bölümünden CSV olarak indirebilir ve hesabınızı Ayarlar → Hesap silme bölümünden silebilirsiniz. Diğer talepleriniz için bize e-posta gönderin. İşlem yapmadan önce kimliğinizi doğrulamanızı isteyebiliriz; yasanın gerektirdiği süre içinde yanıt veririz (KVKK kapsamında normalde 30 gün, GDPR kapsamında bir ay). Talebiniz açıkça dayanaksız veya aşırı olmadıkça bu hakları kullanmak ücretsizdir.",
      ],
    },
    {
      id: "cocuklar",
      heading: "10. Çocuklar",
      paragraphs: [
        "Interis 16 yaşından küçük çocuklara yönelik değildir. En az 16 yaşında ancak 18 yaşından küçüksanız hizmeti kullanmak için ebeveyn veya vasi izniniz gerekir. Bir hesabın 16 yaşından küçük bir çocuğa ait olduğunu öğrenirsek hesabı ve ilgili verileri sileriz. Bir çocuğun hesap oluşturduğunu düşünüyorsanız bizimle iletişime geçin.",
      ],
    },
    {
      id: "degisiklikler-iletisim",
      heading: "11. Değişiklikler ve iletişim",
      paragraphs: [
        "Otomatik kararlar almayız veya sizi pazarlama amacıyla profillemeyiz. Hizmet değiştikçe bu politikayı güncelleyebiliriz; sürüm ve yürürlük tarihi sayfanın başında gösterilir, önemli değişiklikler uygun olduğunda sitede veya e-posta ile duyurulur.",
        `Veri sorumlusu ve iletişim: ${LEGAL_CONTROLLER.name}, ${LEGAL_CONTROLLER.tr.capacity}, ${LEGAL_CONTROLLER.tr.jurisdiction} — ${email}. Ayrıca Kişisel Verileri Koruma Kurulu'na veya yerel denetim makamınıza şikâyette bulunabilirsiniz.`,
      ],
    },
  ],
  related: [
    { id: "privacy", note: "İngilizce sürüm" },
    { id: "kvkk", note: "KVKK Aydınlatma Metni" },
    { id: "cookies", note: "İngilizce sürüm" },
    { id: "cookies-tr", note: "Çerez Politikası" },
    { id: "terms", note: "İngilizce sürüm" },
    { id: "terms-tr", note: "Hizmet Koşulları" },
  ],
};
