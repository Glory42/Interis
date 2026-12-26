import { LEGAL_CONTROLLER } from "../controller";
import type { LegalDocumentContent } from "../types";

const email = LEGAL_CONTROLLER.email;
const site = LEGAL_CONTROLLER.site;

export const termsTrDocument: LegalDocumentContent = {
  language: "tr",
  label: "Koşullar",
  title: "Hizmet Koşulları",
  description:
    "Siteyi, uygulamaları ve herkese açık API'yi kullanımınız için sizinle Interis arasındaki sözleşme.",
  version: "1.0",
  effectiveDate: "2026-12-26",
  intro: [
    `Bu Hizmet Koşulları ("Koşullar"), ${LEGAL_CONTROLLER.jurisdiction} ülkesinde ${LEGAL_CONTROLLER.capacity} olarak faaliyet gösteren ${LEGAL_CONTROLLER.name} tarafından işletilen Interis (${site}) sitesine, uygulamalarına ve API'sine erişiminizi ve bunları kullanımınızı düzenler.`,
    `Hesap oluşturarak veya Interis'i kullanarak bu Koşulları kabul eder; Gizlilik Politikamızı (/legal/privacy-tr; İngilizce: /legal/privacy) ve KVKK Aydınlatma Metni'ni (/legal/kvkk) okuduğunuzu kabul edersiniz. Kabul etmiyorsanız hizmeti kullanmayın. Sorularınız için ${email} adresine yazabilirsiniz.`,
  ],
  sections: [
    {
      id: "uygunluk",
      heading: "1. Uygunluk",
      bullets: [
        "Interis'i kullanmak için en az 16 yaşında olmalısınız. 16 yaşında veya daha büyük olmakla birlikte yaşadığınız yerde hâlâ reşit değilseniz ebeveyn veya vasi izniniz gerekir.",
        "Bu sözleşmeyi hukuken yapabilme ehliyetine sahip olmalı ve yürürlükteki hukuk uyarınca hizmeti kullanmaktan yasaklı olmamalısınız.",
        "Tek bir hesap tutabilir ve doğru kayıt bilgileri vermelisiniz. Başka birinin kimliğine bürünmeyin veya moderasyondan kaçınmak için hesap oluşturmayın.",
      ],
    },
    {
      id: "hesabiniz",
      heading: "2. Hesabınız",
      paragraphs: [
        "Parolanızı, e-postanızı ve güvenlik sorusu yanıtınızı güvende tutun; hesabınız altındaki etkinliklerden siz sorumlusunuz. Hesabınızın ele geçirildiğinden şüpheleniyorsanız bize derhâl bildirin. Kullanıcıları korumak veya bu Koşulları uygulamak için hesapları askıya alabilir ya da kısıtlayabiliriz.",
        "Hesap ayarlarınızı değiştirebilir, günlüğünüzü CSV olarak dışa aktarabilir ve hesabınızı istediğiniz zaman Ayarlar bölümünden silebilirsiniz. Hesap silme kalıcıdır; sınırlı moderasyon veya denetim kayıtlarını saklamak zorunda olduğumuz durumlar dışında profilinizi, içeriklerinizi ve yüklediğiniz avatarları Gizlilik Politikasında açıklandığı gibi sileriz.",
      ],
    },
    {
      id: "iceriginiz",
      heading: "3. İçeriğiniz",
      paragraphs: [
        "Oluşturduğunuz günlük kayıtları, incelemeler, yorumlar, gönderiler, listeler ve diğer içeriklerin mülkiyeti sizde kalır. Interis'i işletmek için bize içeriğinizi hizmeti sunmak amacıyla barındırma, saklama, çoğaltma, uyarlama (örneğin görselleri yeniden boyutlandırma veya bağlantı önizlemeleri oluşturma), gösterme ve herkese açık profiller, herkese açık API ve bağlantı önizlemeleri dahil olmak üzere kullanılabilir kılma konusunda dünya çapında, münhasır olmayan, telifsiz bir lisans verirsiniz.",
        "İçeriğinizden siz sorumlusunuz ve bunu yayınlama haklarına sahip olduğunuzu kabul edersiniz. Herkese açık yaptığınız içerikler başkaları tarafından görüntülenebilir, paylaşılabilir ve kopyalanabilir; buna salt okunur herkese açık API'miz aracılığıyla erişim de dahildir. Yasa dışı, hakaret içeren, taciz edici, nefret söylemi içeren, çocukların cinsel sömürüsüne yönelik, spam, kötü amaçlı yazılım içeren veya başkalarının haklarını ya da gizliliğini ihlal eden içerikler yayınlamayın.",
      ],
    },
    {
      id: "kabul-edilebilir-kullanim",
      heading: "4. Kabul edilebilir kullanım",
      bullets: [
        "Başkalarını taciz etmeyin, tehdit etmeyin, kişisel bilgilerini izinsiz yaymayın (doxing), kimliğine bürünmeyin veya aldatmayın; başkalarını bunları yapmaya teşvik etmeyin.",
        "Belgelenmiş herkese açık API'yi hız sınırları içinde kullanmak dışında Interis'ten veya API'sinden veri kazımayın, toplamayın ya da toplu veri çekmeyin; herkese açık API'yi kişi profilleri oluşturmak veya veri satmak için kullanmayın.",
        "Hız sınırlarını, güvenlik kontrollerini veya erişim kontrollerini aşmayın; hizmeti yoklamayın veya saldırmayın, kötü amaçlı yazılım göndermeyin ya da diğer kullanıcıların Interis kullanımını aksatmayın.",
        "Interis'i spam, istenmeyen reklam, dolandırıcılık veya hukuku ihlal etmek için kullanmayın.",
        "Şüpheli yasa dışı etkinlikleri araştırabilir ve ilgili makamlara bildirebiliriz.",
      ],
    },
    {
      id: "kamuya-acik-veriler",
      heading: "5. Herkese açık profiller, herkese açık API ve üçüncü taraf verileri",
      paragraphs: [
        "Profiller, herkese açık günlük kayıtları, incelemeler ve herkese açık listeler herkes tarafından görülebilir ve arama motorları tarafından dizinlenebilir. Özel listeler ve özel notlar herkese açık gösterilmez. Salt okunur herkese açık API, bir kullanıcının herkese açık verilerini gösteren widget'lar ve harici siteler için tasarlanmıştır; insanlara zarar vermek, hizmeti aşırı yüklemek veya kimliklerini kaldırmak (de-anonymise) için kullanılamaz.",
        "Film ve dizi üst verileri, afişler ve diğer katalog verileri TMDB'den gelir. Interis, TMDB API'sini kullanır ancak TMDB tarafından onaylanmış veya sertifikalandırılmış değildir. Üçüncü taraf içerik ve hizmetleri kendi şartlarına tabidir.",
      ],
    },
    {
      id: "moderasyon",
      heading: "6. Moderasyon ve hesabın sonlandırılması",
      paragraphs: [
        "Küçük bir hizmetiz ve tüm içeriği önceden incelemeyiz. İçeriğin veya davranışın bu Koşulları ihlal ettiğine, kullanıcılar için risk oluşturduğuna ya da yasanın gerektirdiğine inandığımızda içeriği kaldırabilir veya kısıtlayabilir, hesapları askıya alabilir ya da sonlandırabilir ve moderasyon işlemlerinin kayıtlarını tutabiliriz. Raporlar kullanıcılar tarafından gönderilebilir ve yöneticiler tarafından incelenir.",
        "Bir ihlal nedeniyle hesabınızı askıya alır veya sonlandırırsak bize e-posta göndererek itiraz edebilirsiniz. Ayrıca özelliklere erişimi kısıtlayabilir veya hizmeti kısmen ya da tamamen her zaman durdurabiliriz.",
      ],
    },
    {
      id: "telif-bildirimleri",
      heading: "7. Telif hakkı bildirimleri",
      paragraphs: [
        `Interis'teki bir içeriğin telif hakkınızı veya diğer haklarınızı ihlal ettiğini düşünüyorsanız ${email} adresine iletişim bilgilerinizi, eserin açıklamasını, içeriğin bağlantısını veya yerini, kullanımın izinsiz olduğuna dair iyi niyetli inancınızı belirten bir açıklamayı ve bilgilerin doğru olduğu ile işlem yapmaya yetkili olduğunuza dair bir açıklamayı gönderin. Bildirimi inceler ve içeriği kaldırabilir ya da tekrar tekrar ihlal eden hesapları devre dışı bırakabiliriz.`,
      ],
    },
    {
      id: "erisilebilirlik",
      heading: "8. Erişilebilirlik ve değişiklikler",
      paragraphs: [
        "Interis ücretsiz sunulan kişisel bir projedir. Hizmet; bakım, kötüye kullanımın azaltılması veya altyapı sorunları dahil olmak üzere her zaman değiştirilebilir, kesintiye uğrayabilir, sınırlandırılabilir veya durdurulabilir. Hizmetin kesintisiz veya hatasız olacağını ya da verilerin her zaman erişilebilir olacağını garanti etmeyiz; önemli her şeyin kendi kopyanızı günlük dışa aktarma özelliğini kullanarak saklayın.",
      ],
    },
    {
      id: "sorumluluk-reddi",
      heading: "9. Sorumluluk reddi ve sorumluluğun sınırlandırılması",
      paragraphs: [
        "Yasanın izin verdiği azami ölçüde Interis \"olduğu gibi\" ve \"mevcut olduğu şekilde\", açık veya zımni hiçbir garanti olmaksızın sunulur; belirli bir amaca uygunluk ve ihlal etmeme garantileri de buna dahildir. Hizmeti kullanmanızdan veya kullanamamanızdan kaynaklanan dolaylı, arızi, özel, sonuçsal veya cezalandırıcı zararlardan ya da veri, kâr veya itibar kaybından sorumlu değiliz.",
        "Bu Koşullardaki hiçbir hüküm, yasayla hariç tutulamayan veya sınırlandırılamayan sorumluluğu (dolandırıcılık, kasıtlı kötü davranış veya zorunlu tüketici haklarınız dahil) hariç tutmaz veya sınırlamaz. Tüketiciyseniz, ikamet ettiğiniz ülkenin hukukundan doğan zorunlu korumaları saklı tutarsınız.",
      ],
    },
    {
      id: "sorumlulugunuz",
      heading: "10. Sorumluluğunuz",
      paragraphs: [
        "Yasanın izin verdiği ölçüde, içeriğinizden, hizmeti kullanmanızdan veya bu Koşulları ya da başkalarının haklarını ihlal etmenizden kaynaklanan talepler, kayıplar veya masraflardan sorumlu olmayı kabul edersiniz. Davranışınızla ilgili tarafımıza ulaşan herhangi bir talebi size bildiririz.",
      ],
    },
    {
      id: "degisiklikler",
      heading: "11. Bu Koşullarda yapılan değişiklikler",
      paragraphs: [
        "Hizmet geliştikçe bu Koşulları güncelleyebiliriz. Güncel sürüm ve yürürlük tarihi bu sayfanın başında yer alır. Bir değişiklik haklarınızı önemli ölçüde etkiliyorsa uygun olduğunda sitede veya e-posta ile makul bir bildirim yaparız. Yürürlük tarihinden sonra Interis'i kullanmaya devam etmeniz güncellenmiş Koşulları kabul ettiğiniz anlamına gelir; kabul etmiyorsanız hizmeti kullanmayı bırakabilir ve hesabınızı silebilirsiniz.",
      ],
    },
    {
      id: "uygulanacak-hukuk",
      heading: "12. Uygulanacak hukuk ve iletişim",
      paragraphs: [
        `Bu Koşullar, ikamet ettiğiniz ülkedeki zorunlu tüketici korumaları saklı kalmak kaydıyla ${LEGAL_CONTROLLER.jurisdiction} hukukuna tabidir. Uyuşmazlıklarda, yasanın size yerel mahkemelerinizde dava açma hakkı verdiği durumlar dışında ${LEGAL_CONTROLLER.jurisdiction} mahkemeleri yetkilidir.`,
        `Herhangi bir sorunu gayriresmî olarak çözmeye çalışabilmemiz için lütfen önce ${email} adresinden bizimle iletişime geçin. Veri sorumlusu: ${LEGAL_CONTROLLER.name}, ${LEGAL_CONTROLLER.capacity}, ${LEGAL_CONTROLLER.jurisdiction}.`,
      ],
    },
  ],
  related: [
    { id: "privacy", note: "İngilizce sürüm" },
    { id: "terms", note: "İngilizce sürüm" },
    { id: "privacy-tr", note: "Gizlilik Politikası" },
    { id: "kvkk", note: "KVKK Aydınlatma Metni" },
    { id: "cookies", note: "İngilizce sürüm" },
    { id: "cookies-tr", note: "Çerez Politikası" },
  ],
};
