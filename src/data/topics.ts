// Konu bazında yıldız puanlama. Her kategorinin kendi konu listesi var.
// Kullanıcı önce aracına "Genel puan" verir (zorunlu), sonra bildiği konulara 1-5 yıldız verir (en az MIN_TOPICS).
// Konu anahtarları veritabanında (ya_scores.topic) saklanır: bir anahtarın adı değişebilir, anahtarın kendisi değişmemeli.

export type Topic = { key: string; label: string; hint: string };

export const MIN_TOPICS = 3;

const T = (key: string, label: string, hint: string): Topic => ({ key, label, hint });

const motor = T("motor", "Motor", "Güç, çekiş, ses, arıza");
const sanziman = T("sanziman", "Şanzıman", "Vites geçişleri, debriyaj, arıza");
const kaporta = T("kaporta", "Kaporta ve boya", "Sac kalitesi, boya, pas, çizilme");
const ic = T("ic", "İç mekân ve malzeme", "Plastikler, gıcırtı, koltuklar");
const konfor = T("konfor", "Sürüş konforu", "Süspansiyon, ses yalıtımı, uzun yol");
const yolTutus = T("yol-tutus", "Yol tutuş ve fren", "Viraj, direksiyon, fren");
const yakit = T("yakit", "Yakıt tüketimi", "Gerçek tüketim, depo menzili");
const elektronik = T("elektronik", "Elektronik ve donanım", "Ekran, sensörler, elektrik arızaları");
const saglamlik = T("saglamlik", "Genel sağlamlık", "Ne sıklıkla arızalandı?");
const servis = T("servis", "Servis ve yedek parça", "Yetkili servis, parça bulma süresi");
const bakim = T("bakim", "Bakım maliyeti", "Periyodik bakım, parça fiyatları");
const deger = T("deger", "İkinci el değeri", "Satarken değerini koruyor mu?");

const car = [motor, sanziman, kaporta, ic, konfor, yolTutus, yakit, elektronik, saglamlik, servis, bakim, deger];

export const topicSets: Record<string, Topic[]> = {
  otomobil: car,
  "arazi-suv-pickup": [motor, sanziman, kaporta, ic, konfor, T("arazi", "Arazi kabiliyeti", "Çekiş, yerden yükseklik, 4x4"), yakit, elektronik, saglamlik, servis, bakim, deger],
  elektrikli: [
    T("motor", "Motor ve performans", "Hızlanma, çekiş"), T("menzil", "Gerçek menzil", "Yazda ve kışta kaç km gidiyor?"),
    T("sarj", "Şarj", "Şarj hızı, ev ve istasyon şarjı"), T("batarya", "Batarya", "Kapasite kaybı, ısınma"),
    kaporta, ic, konfor, T("elektronik", "Yazılım ve elektronik", "Ekran, güncellemeler, hatalar"), saglamlik, servis, bakim, deger,
  ],
  motosiklet: [
    motor, T("sanziman", "Şanzıman ve debriyaj", "Vites, debriyaj, zincir/kayış"), T("kaporta", "Kaporta ve plastikler", "Grenaj, boya, gıcırtı"),
    T("konfor", "Sürüş konforu", "Sele, süspansiyon, rüzgâr"), yolTutus, yakit, elektronik, saglamlik, servis, bakim, deger,
  ],
  "minivan-panelvan": [motor, sanziman, kaporta, ic, konfor, T("yuk", "Yük ve oturma alanı", "Bagaj, koltuk düzeni, kapılar"), yakit, elektronik, saglamlik, servis, bakim, deger],
  ticari: [
    motor, sanziman, T("kaporta", "Kabin ve kasa", "Sac, boya, kasa sağlamlığı"), T("konfor", "Kabin konforu", "Koltuk, yatak, ses, klima"),
    T("yuk", "Yük ve çekiş kapasitesi", "Yüklüyken performans"), yakit, elektronik, saglamlik, servis, bakim, deger,
  ],
  kiralik: [
    T("arac-durumu", "Aracın durumu", "Hasar, lastik, bakım"), T("temizlik", "Temizlik", "Teslim aldığında"),
    motor, konfor, yakit, T("firma", "Kiralama firması", "Teslim, iade, depozito"), T("fiyat", "Fiyat / performans", "Ödediğine değdi mi?"),
  ],
  deniz: [
    motor, T("govde", "Gövde ve güverte", "Gövde kalitesi, osmoz, güverte"), T("ic", "İç mekân", "Kamara, malzeme"),
    T("seyir", "Seyir özellikleri", "Dalgada davranış, manevra"), yakit, elektronik, saglamlik, servis, bakim, deger,
  ],
  hasarli: [
    kaporta, motor, sanziman, T("onarim", "Onarım kalitesi", "Usta ve servis işçiliği"), T("parca", "Parça bulma", "Orijinal / muadil parça"),
    T("sigorta", "Sigorta ve ekspertiz", "Hasar dosyası, ödeme"), saglamlik, bakim, deger,
  ],
  karavan: [
    T("motor", "Motor / çekici uyumu", "Çekiş, yokuş, yük altında"), T("kaporta", "Kasa ve yalıtım", "Su alma, ısı yalıtımı"),
    T("ic", "Yaşam alanı", "Yatak, mutfak, depolama"), T("tesisat", "Su ve elektrik tesisatı", "Akü, güneş paneli, tesisat"),
    T("konfor", "Yol konforu", "Sallanma, rüzgâr"), yakit, saglamlik, servis, bakim, deger,
  ],
  klasik: [
    motor, sanziman, kaporta, ic, T("parca", "Parça bulma", "Yedek parça, muadil"), T("usta", "Usta bulma", "Bilen usta, servis"),
    T("keyif", "Sürüş keyfi", "Kullanırken verdiği his"), saglamlik, bakim, deger,
  ],
  hava: [
    motor, T("aviyonik", "Aviyonik", "Gösterge ve seyrüsefer sistemleri"), T("kabin", "Kabin", "Görüş, oturma, ses"),
    T("ucus", "Uçuş karakteristiği", "Kontrol, kalkış, iniş"), yakit, saglamlik, servis, bakim, deger,
  ],
  atv: [motor, sanziman, T("sasi", "Şasi ve süspansiyon", "Darbe, salınım"), T("arazi", "Arazi kabiliyeti", "Çamur, taş, yokuş"), konfor, yakit, saglamlik, servis, bakim, deger],
  utv: [motor, sanziman, T("sasi", "Şasi ve süspansiyon", "Darbe, salınım"), T("arazi", "Arazi kabiliyeti", "Çamur, taş, yokuş"), konfor, yakit, saglamlik, servis, bakim, deger],
  engelli: [T("adaptasyon", "Adaptasyon ve kullanım", "El kumandası, biniş kolaylığı"), ...car],
  "tarim-is-makineleri": [
    motor, sanziman, T("hidrolik", "Hidrolik", "Kaldırma, kaçak, güç"), T("kabin", "Kabin ve konfor", "Klima, koltuk, görüş"),
    T("verim", "İş verimi", "Tarlada / sahada performans"), yakit, saglamlik, servis, bakim, deger,
  ],
};

export function topicsFor(category: string): Topic[] {
  return topicSets[category] ?? car;
}

export function topicLabel(category: string, key: string) {
  return topicsFor(category).find((t) => t.key === key)?.label ?? key;
}

/** Sıralamada az puanlı modellerin öne fırlamaması için: ortalamayı birkaç "orta" puanla dengeler. */
export const weighted = (avg: number, n: number, prior = 3, weight = 3) => (avg * n + prior * weight) / (n + weight);

export const starWords = ["", "Çok kötü", "Kötü", "Orta", "İyi", "Çok iyi"];

/** Konunun adı: önce kategorinin listesinde, yoksa tüm listelerde arar. */
export function anyTopicLabel(category: string, key: string) {
  const own = topicsFor(category).find((t) => t.key === key);
  if (own) return own.label;
  for (const set of Object.values(topicSets)) { const t = set.find((x) => x.key === key); if (t) return t.label; }
  return key;
}
