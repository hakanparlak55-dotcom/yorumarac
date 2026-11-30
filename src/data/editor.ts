// YorumAraç editör puanları: yapay zekâ (Claude) internetteki test, kronik sorun ve kullanıcı şikâyeti
// kaynaklarını tarayarak hazırladı. Araç sahiplerinin puanlarından AYRI tutulur; ortalamalara,
// trende ve sıralamaya karışmaz. Bir konu için kaynaklarda dayanak yoksa o konu puanlanmaz.
// Anahtar: "marka-slug/model-slug" (kategoriden bağımsız: aynı model her kategoride aynı editör puanını gösterir).

export type EditorRating = {
  /** 1-5 arası, yarım puan adımlarıyla. */
  overall: number;
  /** Konu anahtarı → 1-5. Yalnızca dayanağı bulunan konular. */
  scores: Record<string, number>;
  /** Hangi kasa / motor için geçerli. */
  basis: string;
  summary: string;
  plus: string[];
  minus: string[];
  sources: { title: string; url: string }[];
  /** Hazırlandığı tarih (YYYY-AA-GG). */
  date: string;
};

const D = "2026-11-30";

export const editorRatings: Record<string, EditorRating> = {
  "fiat/egea": {
    overall: 3,
    basis: "2015 sonrası kasa; 1.4 Fire, 1.0 FireFly ve 1.6 Multijet motorlar",
    scores: { motor: 3, sanziman: 3, yakit: 4, saglamlik: 3, servis: 3, bakim: 4, deger: 4 },
    summary: "Ucuz bakımı, düşük tüketimi ve ikinci elde aranır olmasıyla mantıklı bir aile aracı. Kısa yolda dizelde EGR ve partikül filtresi tıkanması, FireFly'da yağ eksiltme ve çift kavramalı otomatikte kavrama aşınması en sık anlatılan sorunlar.",
    plus: ["Düşük yakıt tüketimi", "Basit, ucuz bakım (özellikle 1.4 Fire)", "İkinci elde kolay satılıyor"],
    minus: ["Dizelde kısa yol kullanımında EGR / DPF tıkanması", "DCT otomatikte kavrama aşınması ve kalkışta titreme", "Serviste çözülemeyen arıza şikâyetleri"],
    sources: [
      { title: "araclo · Fiat Egea kronik sorunları", url: "https://www.araclo.com/vehicles/fiat-egea/kronik-sorunlar" },
      { title: "arabalar.com.tr · Egea'nın kronik sorunları abartılıyor mu?", url: "https://www.arabalar.com.tr/test/fiat-egeanin-kronik-sorunlari-abartiliyor-mu" },
      { title: "araclo · Egea 1.4 Fire rehberi", url: "https://www.araclo.com/blog/fiat-egea-1.4-fire-sorunlari-bakim-ve-satin-alma-rehberi-2026" },
      { title: "Şikayetvar · Fiat Egea 2025 model", url: "https://www.sikayetvar.com/fiat/egea/2025-model" },
    ],
    date: D,
  },
  "renault/clio": {
    overall: 3,
    basis: "Clio 5 (2019 sonrası); 1.0 TCe, 1.3 TCe, 1.5 dCi ve E-Tech",
    scores: { motor: 3, sanziman: 3, elektronik: 2, saglamlik: 3 },
    summary: "Sınıfının en geniş bagajlarından biri ve zengin donanımla öne çıkıyor; Euro NCAP'ten 5 yıldız aldı. Buna karşılık park halinde akü boşalması, multimedya ekranının kararıp yeniden başlaması ve start-stop sorunları çok anlatılıyor; 2025'te ön salıncak rotil somunları için geri çağırma oldu.",
    plus: ["Geniş bagaj", "Euro NCAP 5 yıldız (2019)", "Temel pakette bile LED farlar"],
    minus: ["Akünün park halinde boşalması (2020-2021)", "Multimedya ekranı kararma / yeniden başlama", "CVT otomatikte gazdan ayak çekince silkeleme"],
    sources: [
      { title: "araclo · Renault Clio V kronik sorunları", url: "https://www.araclo.com/vehicles/renault-clio/clio5/kronik-sorunlar" },
      { title: "DonanımHaber · Clio 5 kronik arızası bol mu?", url: "https://forum.donanimhaber.com/clio5-kronik-arizasi-bol-sorunlu-bir-arac-mi--146973632" },
      { title: "Carbuyer · Clio güvenilirlik ve güvenlik", url: "https://www.carbuyer.co.uk/renault/clio/reliability" },
    ],
    date: D,
  },
  "toyota/corolla": {
    overall: 4.5,
    basis: "Corolla E210 (2019 sonrası) 1.8 Hybrid",
    scores: { motor: 4, sanziman: 5, konfor: 4, yakit: 5, elektronik: 3, saglamlik: 5, servis: 4, bakim: 5 },
    summary: "Hibrit sistemi ve e-CVT şanzımanı ticari kullanımda yüz binlerce kilometreyi sorunsuz gördüğü için sağlamlıkta sınıfın en iyilerinden. En sık sorun küçük 12 V akünün erken bitmesi; ekran ve telefon bağlantısı şikâyetleri de var. Performans ve ön koltuk konforu bazı sahipleri tatmin etmiyor.",
    plus: ["Hibrit sistem ve e-CVT'de bilinen ağır arıza yok", "Çok düşük yakıt tüketimi", "Parça bol, bakım ucuz"],
    minus: ["12 V akünün erken bitmesi", "Multimedya ve telefon bağlantısı aksaklıkları", "Hızlanma sınırlı"],
    sources: [
      { title: "araclo · Corolla E210 1.8 Hybrid", url: "https://www.araclo.com/vehicles/toyota-corolla/e210/1-8-hybrid" },
      { title: "araclo · Corolla E210 makyajlı kronik sorunları", url: "https://www.araclo.com/vehicles/toyota-corolla/e210-makyajli/1-8-hybrid/kronik-sorunlar" },
      { title: "KBB · Corolla Hybrid sahip yorumları", url: "https://www.kbb.com/toyota/corolla-hybrid/2026/consumer-reviews/" },
    ],
    date: D,
  },
  "togg/t10x": {
    overall: 3.5,
    basis: "T10X V1 / V2, standart ve uzun menzil",
    scores: { motor: 4, menzil: 4, sarj: 3, batarya: 3, konfor: 4, elektronik: 2, saglamlik: 3, servis: 2 },
    summary: "Sürüş konforu, performansı ve Euro NCAP'ten aldığı 5 yıldızla güçlü; 200 bin km'deki bir araçta 362 km menzil ölçülmesi bataryanın iyi dayandığını gösteriyor. Ama yazılım donmaları, navigasyon hataları, şarj ve batarya arızaları ile servis ve ikame araç şikâyetleri çok.",
    plus: ["Konforlu ve güçlü sürüş", "Euro NCAP 5 yıldız (2025)", "Yüksek kilometrede de iyi menzil"],
    minus: ["Ekran ve yazılım donmaları, navigasyon hataları", "Şarj ve batarya arızası şikâyetleri", "Servis süresi ve ikame araç şikâyetleri"],
    sources: [
      { title: "araclo · TOGG T10X RWD Uzun Menzil", url: "https://www.araclo.com/vehicles/togg-t10x/t10x1/rwd-uzun-menzil" },
      { title: "Webtekno · TOGG kullanıyorsanız bilmeniz gerekenler", url: "https://www.webtekno.com/togg-kullaniyorsaniz-bilmeniz-dikkat-etmeniz-gerekenler-h221443.html" },
      { title: "Tamindir · 200 bin km'de TOGG T10X bataryası", url: "https://www.tamindir.com/haber/200-bin-km-togg-t10x-batarya_105408/" },
      { title: "Şikayetvar · T10X batarya", url: "https://www.sikayetvar.com/togg/t10x-batarya" },
    ],
    date: D,
  },
  "volkswagen/passat": {
    overall: 4,
    basis: "Passat B9 Variant (2024 sonrası); 1.5 eTSI, 2.0 TDI",
    scores: { sanziman: 3, ic: 5, konfor: 4, "yol-tutus": 4, yakit: 4, elektronik: 3, deger: 4 },
    summary: "Kaliteli iç mekânı, geniş kabini ve bagajı, konforu ve yol tutuşuyla segmentinin güçlü aracı; ikinci elde de değerini iyi koruyor. Kuru kavramalı DSG şanzımanın dur-kalk trafikte titreme ve mekatronik riski hâlâ en çok tartışılan konu; multimedya menüleri karışık bulunuyor.",
    plus: ["Kaliteli iç mekân", "Geniş kabin ve bagaj", "İkinci elde güçlü"],
    minus: ["Kuru kavramalı DSG'de dur-kalk titreşimi ve mekatronik riski", "Karmaşık multimedya menüleri"],
    sources: [
      { title: "araclo · Passat Variant 1.5 eTSI inceleme", url: "https://www.araclo.com/blog/volkswagen-passat-variant-1.5-etsi-inceleme-alinir-mi-fiyat-donanim-ve-kullanici-yorumlari-2026" },
      { title: "CarGurus · Volkswagen Passat (2024-)", url: "https://www.cargurus.co.uk/research/Volkswagen-Passat-2024-mg663" },
      { title: "Haber Gazetesi · Passat kronik sorunları", url: "https://www.habergazetesi.com.tr/volkswagen-passat-kronik-sorunlari-ve-kullanici-sikayetleri/amp" },
    ],
    date: D,
  },
  "hyundai/i20": {
    overall: 4,
    basis: "i20 BC3 (2020 sonrası); 1.2 MPI, 1.4 MPI, 1.0 T-GDI",
    scores: { motor: 4, sanziman: 3, yakit: 4, saglamlik: 4, servis: 3, bakim: 4, deger: 4 },
    summary: "Atmosferik MPI motorlarında ağır bir kronik arıza yok; düşük tüketim, ucuz bakım ve ikinci elde aranırlık şehir için güçlü bir paket sunuyor. Yüksek kilometrede triger zinciri uzaması ve yağ eksiltme görülebiliyor; otomatik şanzımanda erken değişim ve parça bekleme şikâyetleri var.",
    plus: ["MPI motorlarda ağır kronik arıza yok", "Düşük tüketim, ucuz bakım", "İkinci elde aranıyor"],
    minus: ["Yüksek km'de triger zinciri uzaması ve yağ eksiltme", "Otomatik şanzımanda erken değişim, parça bekleme"],
    sources: [
      { title: "araclo · i20 1.4 MPI kullanıcı sorunları", url: "https://www.araclo.com/vehicles/hyundai-i20-1.4-mpi/degerlendirmeler/kullanici-sorunlari" },
      { title: "araclo · i20 1.2 MPI mi 1.4 MPI mi", url: "https://www.araclo.com/blog/hyundai-i20-1.2-mpi-mi-1.4-mpi-mi-karsilastirma-ve-yorumlar" },
      { title: "arabalar.com.tr · i20 otomatik sürüş deneyimi", url: "https://www.arabalar.com.tr/test/hyundai-i20-otomatik-surus-deneyimi-nasil-bir-araba" },
    ],
    date: D,
  },
  "dacia/sandero": {
    overall: 3.5,
    basis: "Sandero III (2021 sonrası) 1.0 TCe ve ECO-G",
    scores: { motor: 3, kaporta: 3, ic: 4, konfor: 3, saglamlik: 4, bakim: 4 },
    summary: "Renault'nun denenmiş parçalarını kullandığı için güvenilirlik anketlerinde iyi sonuç veriyor; fiyatına göre iç mekânı tatmin edici, bakımı ucuz. Euro NCAP'te 2 yıldızla kaldı; kabin gürültülü, TCe motorda güç aktarımı kesik kesik, bazı yeni araçlarda yağmurda su alma bildirildi.",
    plus: ["Denenmiş Renault parçaları, ucuz bakım", "Fiyatına göre iyi iç mekân", "Güvenilirlik anketlerinde iyi"],
    minus: ["Euro NCAP 2 yıldız (2021)", "Kabin gürültüsü", "TCe'de enjeksiyon uyarısı ve güç kaybı; su alma şikâyetleri"],
    sources: [
      { title: "araclo · Sandero III kronik sorunları", url: "https://www.araclo.com/vehicles/dacia-sandero/sandero3/kronik-sorunlar" },
      { title: "Auto Express · Sandero güvenilirlik ve güvenlik", url: "https://autoexpress.co.uk/dacia/sandero/355852/dacia-sandero-review-reliability-and-safety" },
      { title: "Carbuyer · Sandero güvenilirlik", url: "https://carbuyer.co.uk/dacia/sandero/reliability" },
    ],
    date: D,
  },
  "peugeot/2008": {
    overall: 3,
    basis: "2008 II (2020 sonrası) 1.2 PureTech 130 EAT8",
    scores: { motor: 2, sanziman: 4, ic: 4, yakit: 4, saglamlik: 2, servis: 2 },
    summary: "i-Cockpit iç mekânı, ferah kabini, düşük tüketimi ve Aisin kaynaklı EAT8 otomatiğiyle cazip. Ama 1.2 PureTech motorun yağ içinde çalışan triger kayışı bu modelin en büyük riski; buji ve garanti kapsamı tartışmaları da sık. Peugeot yeni nesil zincirli motoru tanıttı, Türkiye'deki 2008'lerde hâlâ 1.2 PureTech var.",
    plus: ["Şık ve ferah iç mekân", "Düşük yakıt tüketimi", "EAT8 otomatik şanzıman"],
    minus: ["Yağlı triger kayışı riski (1.2 PureTech)", "Garanti kapsamı tartışmaları", "Sık buji değişimi"],
    sources: [
      { title: "araclo · 2008 1.2 PureTech alınır mı?", url: "https://www.araclo.com/blog/peugeot-2008-1.2-puretech-alinir-mi-sorunlar-ve-kullanici-yorumlari-2026" },
      { title: "Türkiye Gazetesi · 1.2 PureTech triger sorunu", url: "https://www.turkiyegazetesi.com.tr/t-otomobil/arac-almadan-once-gercegini-ogrenin-12-puretech-motor-triger-sorunu-nedir-yeni-model-1762948" },
      { title: "Webtekno · 1.2 PureTech yağlı kayış sorunu", url: "https://www.webtekno.com/1-2-puretech-yagli-kayis-sorunu-h219396.html" },
    ],
    date: D,
  },
  "renault/megane-sedan": {
    overall: 3,
    basis: "Megane IV Sedan (2016 sonrası); 1.3 TCe 140 ve 1.5 Blue dCi, EDC",
    scores: { motor: 3, sanziman: 3, yakit: 4, saglamlik: 3, servis: 2 },
    summary: "Türkiye'de yıllardır en çok satan C sedanlardan; dizeli ekonomik, bakımlı kullanılırsa benzinli 1.3 TCe de sorun çıkarmıyor. Ama 1.3 TCe'de termostat gövdesinden su kaçağı, enjeksiyon uyarısıyla güç kaybı ve yağ eksiltme; EDC'de kavrama ve vites geçiş sesi şikâyetleri yaygın. Servis yanıtlarından memnun olmayanlar çok.",
    plus: ["Dizel motor ekonomik", "Geniş sedan gövde, uygun fiyat"],
    minus: ["1.3 TCe'de termostat / su kaçağı", "Enjeksiyon uyarısı ve güç kaybı", "EDC'de kavrama ve vites sesi şikâyetleri"],
    sources: [
      { title: "araclo · Megane IV makyajlı 1.3 TCe kronik sorunları", url: "https://www.araclo.com/vehicles/renault-megane/megane4-makyajli/1-3-tce-140/kronik-sorunlar" },
      { title: "araclo · Megane 1.3 TCe alınır mı?", url: "https://www.araclo.com/blog/renault-megane-1.3-tce-alinir-mi-yakit-tuketimi-ve-kronik-sorunlar" },
      { title: "Şikayetvar · Megane 4 1.3 TCe titreme", url: "https://www.sikayetvar.com/renault/renault-megan4-13-kalkista-sadece-titreme" },
    ],
    date: D,
  },
  "renault/duster": {
    overall: 3,
    basis: "Yeni Duster (2024 sonrası, CMF-B); 1.2 TCe mild hybrid, ECO-G LPG, E-Tech hybrid",
    scores: { motor: 3, sanziman: 3, elektronik: 3 },
    summary: "Fabrika çıkışlı LPG, 4x4 ve hibrit seçenekleriyle uygun fiyatlı SUV arayanların ilk adreslerinden. Yeni nesil olduğu için uzun vadeli veri az; hibrit şanzımanda yağ kaçağı, ilk aylarda turbo arızası şikâyetleri ve sözü verilen adaptif hız sabitleyici güncellemesinin gelmemesi öne çıkıyor.",
    plus: ["Fabrika çıkışlı LPG ve 4x4 seçeneği", "Fiyatına göre geniş ve donanımlı"],
    minus: ["E-Tech hibrit şanzımanda yağ kaçağı", "İlk aylarda turbo arızası şikâyetleri", "Vaat edilen yazılım güncellemesi gecikti"],
    sources: [
      { title: "araclo · Duster 3 E-Tech Full Hybrid kronik sorunları", url: "https://www.araclo.com/vehicles/renault-duster/duster3/1-8-e-tech-full-hybrid/kronik-sorunlar" },
      { title: "araclo · Renault Duster incelemesi", url: "https://www.araclo.com/blog/renault-duster-incelemesi-motor-secenekleri-sorunlar-ve-kullanici-yorumlari-alinir-mi" },
      { title: "Şikayetvar · Yeni Duster turbo sorunu", url: "https://www.sikayetvar.com/en/renault-us/new-renault-duster-shows-major-turbo-issues-within-one-month" },
    ],
    date: D,
  },
  "toyota/yaris": {
    overall: 4,
    basis: "Yaris (2020 sonrası) 1.5 Hybrid",
    scores: { motor: 4, "yol-tutus": 3, yakit: 5, saglamlik: 4, bakim: 4 },
    summary: "Toyota'nın denenmiş hibrit sistemiyle sınıf ortalamasının üzerinde güvenilirlik ve daha düşük yıllık onarım maliyeti sunuyor; şehir içinde çok az yakıyor. Almanya'daki muayene istatistiklerinde frenleri zayıf çıkıyor; yaşlı araçlarda hibrit batarya değişimi anlatan sahipler var.",
    plus: ["Sınıf ortalamasının üzerinde güvenilirlik", "Şehir içinde çok düşük tüketim", "Yıllık onarım maliyeti düşük"],
    minus: ["Fren muayene istatistiklerinde zayıf", "Yaşlı araçlarda hibrit batarya riski"],
    sources: [
      { title: "AutoPartsPro · Yaris Hybrid sık sorunlar", url: "https://www.autopartspro.co.uk/tips-advice/common-toyota-yaris-hybrid-problems-solutions-and-tips-for-owners-10016" },
      { title: "Carbuyer · Yaris Hybrid sahip yorumları", url: "https://www.carbuyer.co.uk/toyota/yaris/owner-reviews" },
      { title: "AUTO BILD · Yaris Hybrid ikinci el testi", url: "https://www.autobild.de/artikel/toyota-yaris-hybrid-gebrauchtwagen-test-11717217.html" },
    ],
    date: D,
  },
  "hyundai/tucson": {
    overall: 3.5,
    basis: "Tucson NX4 (2021 sonrası); 1.6 T-GDI, 1.6 CRDi, hibrit",
    scores: { motor: 3, sanziman: 3, elektronik: 3, saglamlik: 4 },
    summary: "620 litrelik bagajı ve iyi Euro NCAP sonuçlarıyla aile SUV'u olarak güçlü; ABD'deki güvenilirlik anketinde de ortalamanın üstünde. Fren vakum pompası için geri çağırma, dizelde marş-şarj ünitesi kayış gergisi arızası, hibritte yağa yakıt karışması ve kısa yolda partikül filtresi tıkanması bilinen başlıklar; ekran donması da anlatılıyor.",
    plus: ["620 L bagaj", "İyi Euro NCAP sonucu (2021)", "Güvenilirlik anketlerinde ortalamanın üstünde"],
    minus: ["Fren vakum pompası geri çağırması", "Dizelde marş-şarj kayış gergisi arızası", "Kuru kavramalı 7DCT dur-kalk trafikte zorlanıyor"],
    sources: [
      { title: "araclo · Tucson NX4", url: "https://www.araclo.com/vehicles/hyundai-tucson/nx4" },
      { title: "araclo · Hyundai ve Kia kronik sorunları", url: "https://www.araclo.com/blog/hyundai-ve-kia-kronik-sorunlari-2020-sonrasi-modeller" },
      { title: "Consumer Reports · 2024 Tucson güvenilirlik", url: "https://inventory.consumerreports.org/cars/hyundai/tucson/2024/reliability" },
    ],
    date: D,
  },
  "volkswagen/golf": {
    overall: 3,
    basis: "Golf 8 (2020 sonrası); 1.0 / 1.5 eTSI, DSG",
    scores: { motor: 3, sanziman: 3, elektronik: 2, servis: 2 },
    summary: "Sürüşü ve teknolojisiyle güçlü ama yazılım bu neslin en büyük sıkıntısı: bilgi-eğlence ve geri görüş kamerası için on binlerce araç geri çağrıldı. 48 V sistemde marş-şarj ünitesi arızası kronik olarak anlatılıyor ve garanti dışında pahalıya patlıyor; kuru kavramalı DSG'de titreme ve mekatronik riski sürüyor.",
    plus: ["Sürüş kalitesi ve donanım", "Yaygın servis ağı"],
    minus: ["Yazılım ve multimedya sorunları, geri çağırmalar", "48 V marş-şarj ünitesi arızası", "Kuru kavramalı DSG'de titreme"],
    sources: [
      { title: "Motor1 Türkiye · Golf 8 yazılım geri çağırması", url: "https://tr.motor1.com/news/465918/vw-golf-8-geri-cagirma/" },
      { title: "araclo · Golf VIII 1.5 eTSI kronik sorunları", url: "https://www.araclo.com/vehicles/volkswagen-golf/mk8/1-5-etsi/kronik-sorunlar" },
      { title: "Şikayetvar · Golf 8 alternatör arızası", url: "https://www.sikayetvar.com/volkswagen/garanti-disi-alternator-arizasi-ve-130-bin-tl-ucret-talebi" },
    ],
    date: D,
  },
  "peugeot/3008": {
    overall: 3,
    basis: "3008 III (2024 sonrası); 1.2 Hybrid, 1.6 Plug-in Hybrid",
    scores: { motor: 3, sanziman: 3, ic: 4, yakit: 4, servis: 2 },
    summary: "Yeni nesil zincirli motoruyla eski PureTech kayış derdinden kurtuldu; mild hibritte tüketim Toyota hibritlerine yaklaşıyor, kabini çok beğeniliyor. Buna karşılık 48 V marş-şarj ünitesi ve şanzıman yazılımı için geri çağırmalar var; Türkiye'de tekrarlayan arıza ve aylarca serviste bekleme şikâyetleri dikkat çekiyor.",
    plus: ["Zincirli yeni motor, eski kayış sorunu yok", "Düşük tüketim", "Beğenilen kabin"],
    minus: ["48 V ünite ve şanzıman yazılımı geri çağırmaları", "Uzun servis bekleme şikâyetleri"],
    sources: [
      { title: "araclo · 3008 III 1.2 Hybrid", url: "https://www.araclo.com/vehicles/peugeot-3008/p64/1-2-hybrid" },
      { title: "CarExpert · 2025 Peugeot 3008 Hybrid", url: "https://www.carexpert.com.au/car-reviews/2025-peugeot-3008-hybrid-review" },
      { title: "Şikayetvar · Yeni 3008 Hybrid arızaları", url: "https://www.sikayetvar.com/en/peugeot-us/repeated-malfunctions-in-my-new-peugeot-3008-hybrid" },
    ],
    date: D,
  },
  "fiat/egea-cross": {
    overall: 3,
    basis: "Egea Cross (2021 sonrası); 1.6 Multijet DCT, 1.0 / 1.5 benzinli",
    scores: { motor: 3, sanziman: 2, konfor: 4, saglamlik: 3 },
    summary: "Yüksek oturuşu ve konforuyla memnun eden çok sahibi var; uzun süre sorunsuz kullanan da anlatılıyor. En büyük risk 6 ileri kuru kavramalı DCT: 40-120 bin km arasında kavrama aşınması ve kalkışta titreme pahalı bir arıza. Dizelde kısa yol kullanımında partikül filtresi tıkanıyor.",
    plus: ["Konforlu sürüş", "Yüksek oturuş, geniş kabin"],
    minus: ["DCT'de kavrama aşınması ve titreme", "Kısa yolda dizel partikül filtresi tıkanması"],
    sources: [
      { title: "araclo · Egea Cross 1.6 Multijet kronik sorunları", url: "https://www.araclo.com/vehicles/fiat-egea-cross/356-makyajli/1-6-multijet-130/kronik-sorunlar" },
      { title: "araclo · Egea Cross kronik sorunları", url: "https://www.araclo.com/vehicles/fiat-egea-cross/kronik-sorunlar" },
      { title: "sifiraracal · Fiat sahip yorumları", url: "https://www.sifiraracal.com/fiat-yorumlari" },
    ],
    date: D,
  },
  "renault/captur": {
    overall: 3,
    basis: "Captur II (2020 sonrası) 1.3 TCe EDC",
    scores: { motor: 3, sanziman: 3, elektronik: 2 },
    summary: "Megane ve Duster ile aynı 1.3 TCe motoru ve EDC şanzımanı kullanıyor, sorun listesi de benzer. En sık şikâyet EDC'de özellikle 3'ten 4'e geçişte gelen ıslık benzeri ses; göstergede SOS arıza ve hava yastığı uyarısı yanması da birçok kullanıcı tarafından bildirildi.",
    plus: ["Kompakt boyutta pratik SUV", "Renault grubunun yaygın parçaları"],
    minus: ["EDC'de vites geçiş sesi", "SOS ve hava yastığı uyarı ışıkları", "1.3 TCe'nin bilinen soğutma ve enjeksiyon sorunları"],
    sources: [
      { title: "araclo · Captur 1.3 TCe alınır mı?", url: "https://www.araclo.com/blog/renault-captur-1.3-tce-alinir-mi-yakit-tuketimi-kullanici-sorunlari-ve-tum-detaylar-2026" },
      { title: "araclo · Renault ve Dacia kronik sorunları", url: "https://www.araclo.com/blog/renault-ve-dacia-kronik-sorunlari-2020-sonrasi-modeller" },
    ],
    date: D,
  },
  "toyota/c-hr": {
    overall: 4,
    basis: "C-HR Hybrid (Türkiye'de 2026'da satılan)",
    scores: { yakit: 4, saglamlik: 4, servis: 3 },
    summary: "Türkiye'de en sorunsuz otomobil listelerine giren Toyota hibritlerinden; ortalama tüketim 5 litrenin altında. Toyota'da mekanik sorun az, ama yedek parça tedarik süresi, hibrit batarya güvence koşulları ve yazılım uyarıları kullanıcı memnuniyetini düşürebiliyor. Bu modele özel kaynak sınırlı olduğu için az konu puanlandı.",
    plus: ["Düşük tüketim", "Toyota hibrit güvenilirliği"],
    minus: ["Yedek parça tedarik süresi", "Hibrit batarya güvence koşulları"],
    sources: [
      { title: "araclo · Toyota kronik sorunları (2020 sonrası)", url: "https://www.araclo.com/blog/toyota-kronik-sorunlari-2020-sonrasi-modeller-gercekten-sorunsuz-mu" },
      { title: "araclo · 2026'da en sorunsuz 10 otomobil", url: "https://www.araclo.com/blog/2026da-alinabilecek-en-sorunsuz-10-otomobil-turkiyede-guvenilirlik-rehberi" },
    ],
    date: D,
  },
  "hyundai/bayon": {
    overall: 3,
    basis: "Bayon (2021 sonrası); 1.2 MPI, 1.0 T-GDI",
    scores: { motor: 3, kaporta: 2, elektronik: 3, yakit: 4, saglamlik: 3, servis: 3 },
    summary: "i20 tabanı sayesinde parçası kolay bulunan, mekanik olarak sade ve karma kullanımda 6-7 litre yakan bir şehir aracı. 1.2 MPI motor bu gövdeye zayıf kalıyor; arka cam LED çıtasından su girişi, kapı fitilleri, cam mekanizması, boya kusuru ve klima fan modülü arızası Türkiye'de çok şikâyet ediliyor.",
    plus: ["Parça kolay, bakım sade", "Makul tüketim"],
    minus: ["1.2 MPI motor zayıf", "Su girişi, fitil ve cam şikâyetleri", "Klima fan modülü arızası"],
    sources: [
      { title: "araclo · Bayon 1.2 MPI kronik sorunlar", url: "https://www.araclo.com/vehicles/hyundai-bayon-1.2-mpi/degerlendirmeler/kullanici-sorunlari" },
      { title: "araclo · Bayon 1.0 T-GDI incelemesi", url: "https://www.araclo.com/blog/hyundai-bayon-1.0-t-gdi-incelemesi-ne-kadar-yakar-alinir-mi" },
      { title: "Şikayetvar · Yeni Bayon", url: "https://www.sikayetvar.com/hyundai-motor/bayon/yeni-bayon" },
    ],
    date: D,
  },
  "volkswagen/t-roc": {
    overall: 3,
    basis: "T-Roc A1 (2017-2025) 1.5 TSI DSG",
    scores: { motor: 3, sanziman: 3, ic: 2, yakit: 3, elektronik: 3 },
    summary: "Motoru güçlü ve temiz çalışıyor, tasarımı beğeniliyor. Ama ADAC iç mekânı fiyatına göre ucuz buluyor; şehir içinde gerçek tüketim 7-8 litreye çıkıyor. DSG'de sarsıntılı geçiş ve mekatronik riski, silindir kapatma sistemi (ACT) ve klima ekranında yazılım donmaları sık anlatılan sorunlar.",
    plus: ["Güçlü, temiz motor", "Beğenilen tasarım"],
    minus: ["Fiyatına göre zayıf iç mekân malzemesi", "DSG'de sarsıntı ve mekatronik riski", "ACT ve klima ekranı yazılım sorunları"],
    sources: [
      { title: "ADAC · T-Roc 1.5 TSI DSG", url: "https://www.adac.de/rund-ums-fahrzeug/autokatalog/marken-modelle/vw/t-roc/1generation-facelift/322531" },
      { title: "araclo · T-Roc 1.5 TSI kronik sorunlar", url: "https://www.araclo.com/vehicles/volkswagen-t-roc-1.5-tsi/degerlendirmeler/kullanici-sorunlari" },
      { title: "araclo · T-Roc 1.5 TSI alınır mı?", url: "https://www.araclo.com/blog/volkswagen-t-roc-1.5-tsi-alinir-mi-kronik-sorunlar-yorumlar-ve-ikinci-el-rehberi" },
    ],
    date: D,
  },
};

export function editorFor(brandSlug: string, modelSlug: string): EditorRating | null {
  return editorRatings[`${brandSlug}/${modelSlug}`] ?? null;
}
