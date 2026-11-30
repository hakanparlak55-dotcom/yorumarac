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
};

export function editorFor(brandSlug: string, modelSlug: string): EditorRating | null {
  return editorRatings[`${brandSlug}/${modelSlug}`] ?? null;
}
