import type { Issue, ModelStats, MyRating, RankRow, Rating, RatingTrend, Review, TopicScore } from "../db.js";
import { MIN_TOPICS, topicsFor } from "../data/topics.js";
import { editorFor } from "../data/editor.js";
import { categories, type Category, modelsFor, slugify } from "../data/categories.js";
import { EditorCard, IssueRow, modelHref, PollWidget, QuickStars, RatingLine, ReviewCard, Scorecard, StarInput, Stars } from "./components.js";
import { Breadcrumb, Change, fmt1, Icon, Plate, tl } from "./layout.js";
import { modelRows as modelRowsFor, movers, rows as marketRows, type Row } from "../data/market/index.js";
import type { ModelHistory } from "../data/market/types.js";

export const popular: [string, string, string][] = [
  ["otomobil", "Fiat", "Egea"], ["otomobil", "Renault", "Clio"], ["otomobil", "Toyota", "Corolla"],
  ["otomobil", "TOGG", "T10X"], ["otomobil", "Volkswagen", "Passat"], ["otomobil", "Hyundai", "i20"],
  ["otomobil", "Dacia", "Sandero"], ["otomobil", "Peugeot", "2008"],
  ["otomobil", "Renault", "Megane Sedan"], ["otomobil", "Renault", "Duster"], ["otomobil", "Toyota", "Yaris"],
  ["otomobil", "Hyundai", "Tucson"], ["otomobil", "Volkswagen", "Golf"], ["otomobil", "Peugeot", "3008"],
  ["otomobil", "Fiat", "Egea Cross"], ["otomobil", "Renault", "Captur"], ["otomobil", "Toyota", "C-HR"],
  ["otomobil", "Hyundai", "Bayon"], ["otomobil", "Volkswagen", "T-Roc"], ["otomobil", "TOGG", "T10F"],
];
/** Ana sayfada ilk açılışta görünen model kartı sayısı; kalanlar "Daha fazla model" ile açılır. */
const POPULAR_SHOWN = 12;

export function Home(p: {
  latest: Review[]; issues: Issue[]; board: { target: string; name: string; yes: number; total: number }[];
  counts: Record<string, number>; helpfulMine: Record<string, number>; metooMine: Record<string, number>;
  top: RankRow[]; trend: RatingTrend; popularRatings: Record<string, Rating>; carBrands: string[]; myPopular: Record<string, MyRating>;
}) {
  const t = p.trend;
  const cards = popular.map(([c, b, m]) => {
    const bs = slugify(b), ms = slugify(m);
    const pk = modelRowsFor(c, bs, ms);
    const cheapest = pk.length ? pk.reduce((a, r) => (r.price < a.price ? r : a)) : null;
    const key = `${c}/${bs}/${ms}`;
    const ed = editorFor(bs, ms);
    return { key, ed, href: modelHref(c, bs, ms), rate: `/yorum-yaz?kategori=${c}&marka=${encodeURIComponent(b)}&model=${encodeURIComponent(m)}`, name: `${b} ${m}`, r: p.popularRatings[key], mine: p.myPopular[key], cheapest };
  });
  const carTopics = topicsFor("otomobil");
  const topicRows = carTopics.map((tp) => ({ tp, s: t.topics.find((x) => x.topic === tp.key) })).filter((r) => r.s && r.s.n);
  return (
    <>
      <section class="hero">
        <div class="wrap hero-grid">
          <div class="hero-copy">
            <h1>Araç puanlama yap</h1>
            <p class="hero-sub">Sahipleri aracına konu konu yıldız veriyor: motor, şanzıman, kaporta, yakıt…</p>
            <form class="plate-search" action="/ara" method="get" role="search">
              <label class="sr" for="big-q">Marka veya model</label>
              <span class="plate-tr" aria-hidden="true">TR</span>
              <input id="big-q" name="q" type="search" placeholder="Marka veya model" autocomplete="off" />
              <button class="btn btn-blue" type="submit">Ara</button>
            </form>
            <form class="quick-rate" action="/yorum-yaz" method="get" id="quick-rate">
              <input type="hidden" name="kategori" value="otomobil" />
              <span class="qr-label">Aracın hangisi?</span>
              <label class="sr" for="qr-brand">Marka</label>
              <select name="marka" id="qr-brand" required>
                <option value="">Marka</option>
                {p.carBrands.map((b) => <option>{b}</option>)}
              </select>
              <label class="sr" for="qr-model">Model</label>
              <select name="model" id="qr-model" disabled>
                <option value="">Model</option>
              </select>
              <button class="btn btn-yellow" type="submit">Puan ver</button>
            </form>
            <p class="qr-hint">Acelen mi var? Aşağıdaki modellere tek dokunuşla yıldız ver.</p>
          </div>
          {t.index.n ? <IndexCard index={t.index} /> : <HowItWorks />}
        </div>
      </section>

      <section class="wrap section" aria-labelledby="pop-h">
        <div class="sec-head">
          <h2 id="pop-h">Öne çıkan modeller</h2>
          <a href="/sifir-arac-fiyatlari">Tüm modeller</a>
        </div>
        <ul class="pop-grid">
          {cards.slice(0, POPULAR_SHOWN).map((k) => (
            <li>
              <a class="pop-main" href={k.href}>
                <Plate text={k.name.toUpperCase()} size="s" as="span" />
                {k.r?.n ? (
                  <span class="pop-rate" data-avg-for={k.key}><b>{fmt1(k.r.avg)}</b><Stars value={k.r.avg} size="s" /><small>{k.r.n} puan</small></span>
                ) : (
                  <span class="pop-rate none" data-avg-for={k.key}><Stars value={0} size="s" /><small>Henüz puan yok</small></span>
                )}
                {k.ed ? <span class="pop-editor" title="Yapay zekâ ile hazırlandı; sahiplerin puanına karışmaz">Editör puanı <b>{fmt1(k.ed.overall)}</b> <Stars value={k.ed.overall} size="s" /></span> : null}
                {k.cheapest ? <span class="pop-price">Sıfır <b>{tl(k.cheapest.price)}</b>'den <Change value={k.cheapest.change} /></span> : null}
              </a>
              <div class="pop-cta">
                <QuickStars target={k.key} mine={k.mine} label={k.r?.n ? "Sen de puanla" : "İlk puanı ver"} />
                <a class="pop-detail" href={k.rate}>Ayrıntılı</a>
              </div>
            </li>
          ))}
        </ul>
        {cards.length > POPULAR_SHOWN ? (
          <details class="pop-more">
            <summary>Daha fazla model göster ({cards.length - POPULAR_SHOWN})</summary>
            <ul class="pop-grid">
              {cards.slice(POPULAR_SHOWN).map((k) => (
            <li>
              <a class="pop-main" href={k.href}>
                <Plate text={k.name.toUpperCase()} size="s" as="span" />
                {k.r?.n ? (
                  <span class="pop-rate" data-avg-for={k.key}><b>{fmt1(k.r.avg)}</b><Stars value={k.r.avg} size="s" /><small>{k.r.n} puan</small></span>
                ) : (
                  <span class="pop-rate none" data-avg-for={k.key}><Stars value={0} size="s" /><small>Henüz puan yok</small></span>
                )}
                {k.ed ? <span class="pop-editor" title="Yapay zekâ ile hazırlandı; sahiplerin puanına karışmaz">Editör puanı <b>{fmt1(k.ed.overall)}</b> <Stars value={k.ed.overall} size="s" /></span> : null}
                {k.cheapest ? <span class="pop-price">Sıfır <b>{tl(k.cheapest.price)}</b>'den <Change value={k.cheapest.change} /></span> : null}
              </a>
              <div class="pop-cta">
                <QuickStars target={k.key} mine={k.mine} label={k.r?.n ? "Sen de puanla" : "İlk puanı ver"} />
                <a class="pop-detail" href={k.rate}>Ayrıntılı</a>
              </div>
            </li>
              ))}
            </ul>
          </details>
        ) : null}
      </section>

      {t.hot.length ? (
        <section class="wrap section" aria-labelledby="trend-h">
          <div class="sec-head">
            <h2 id="trend-h">Puan trendi</h2>
            <a href="/puan-siralamasi">Sıralama</a>
          </div>
          <div class={`trend-wrap${t.up.length || t.down.length ? "" : " solo"}`}>
            <ul class="hot-grid">
              {t.hot.map((h) => (
                <li>
                  <a href={`/${h.category}/${h.brand_slug}/${h.model_slug}`}>
                    <Plate text={`${h.brand} ${h.model}`.toUpperCase()} size="s" as="span" />
                    <span class="hot-row">
                      <b class="hot-avg">{fmt1(h.avg)}</b>
                      <Stars value={h.avg} size="s" />
                      <TrendDelta value={h.delta} />
                    </span>
                    <Spark values={h.series} delta={h.delta} />
                    <small>{h.n} puan · son 30 günde {h.rn}</small>
                  </a>
                </li>
              ))}
            </ul>
            {t.up.length || t.down.length ? (
              <div class="movers-box">
                {t.up.length ? <MoverList title="Yükselenler" rows={t.up} /> : null}
                {t.down.length ? <MoverList title="Düşenler" rows={t.down} /> : null}
                <p class="note">Son 30 günün ortalaması, öncesiyle karşılaştırılır.</p>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {topicRows.length ? (
        <section class="wrap section" aria-labelledby="topic-h">
          <div class="sec-head">
            <h2 id="topic-h">Konu endeksi</h2>
            <span class="sec-note">Tüm otomobiller</span>
          </div>
          <ul class="topic-index">
            {topicRows.map(({ tp, s }) => (
              <li class={`tier-${Math.round(s!.avg)}`}>
                <a href={`/puan-siralamasi?kategori=otomobil&konu=${tp.key}`}>
                  <span class="ti-label">{tp.label}</span>
                  <b class="ti-val">{fmt1(s!.avg)}</b>
                  <Stars value={s!.avg} size="s" />
                  <span class="ti-foot"><TrendDelta value={s!.delta} /><small>{s!.n} puan</small></span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {p.top.length ? (
        <section class="wrap section" aria-labelledby="top-h">
          <div class="sec-head">
            <h2 id="top-h">En iyiler</h2>
            <a href="/puan-siralamasi">Tümü</a>
          </div>
          <RankList rows={p.top} by="model" />
        </section>
      ) : null}

      <MarketSection />

      <section class="wrap section" aria-labelledby="cats-h">
        <div class="sec-head">
          <h2 id="cats-h">Diğer araçlar</h2>
          <a href="/kategoriler">Tümü</a>
        </div>
        <ul class="cat-chips">
          {categories.map((c) => (
            <li><a href={`/${c.slug}`}><Icon name={c.icon} /><span>{c.name}</span>{p.counts[c.slug] ? <small>{p.counts[c.slug]}</small> : null}</a></li>
          ))}
        </ul>
      </section>

      <section class="wrap section two-col">
        <div>
          <div class="sec-head">
            <h2>Son puanlar</h2>
            <a href="/son-yorumlar">Hepsi</a>
          </div>
          {p.latest.length ? (
            <div class="review-list">{p.latest.map((r) => <ReviewCard r={r} showVehicle voted={p.helpfulMine[String(r.id)] != null} />)}</div>
          ) : (
            <Empty title="Son puanlar burada görünecek" text="Yukarıdan aracını seç, motoruna, şanzımanına, kaportasına ayrı ayrı yıldız ver. Bir dakika sürer, üyelik gerekmez." href="/yorum-yaz" cta="Puan ver" />
          )}
        </div>
        <aside class="side">
          {p.board.length ? (
            <section class="side-box" aria-labelledby="board-h">
              <h2 id="board-h">Alır mıydın?</h2>
              <ol class="board">
                {p.board.map((r) => {
                  const pct = Math.round((r.yes / r.total) * 100);
                  return (
                    <li>
                      <a href={"/" + r.target}>
                        <span class="board-name">{r.name}</span>
                        <span class="board-bar"><i style={`width:${pct}%`} /></span>
                        <b>%{pct}</b>
                        <small>{r.total} oy</small>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </section>
          ) : null}
          {p.issues.length ? (
            <section class="side-box" aria-labelledby="iss-h">
              <h2 id="iss-h">Kronik sorunlar</h2>
              <ul class="issue-list compact">{p.issues.map((i) => <IssueRow i={i} showVehicle voted={p.metooMine[String(i.id)] != null} />)}</ul>
              <a class="side-more" href="/kronik-sorunlar">Tüm sorunlar</a>
            </section>
          ) : null}
          {!p.board.length && !p.issues.length ? (
            <section class="side-box">
              <h2>Kronik sorunlar</h2>
              <p class="empty-mini">Aracında tekrar eden bir arıza mı var? Model sayfasındaki “Sorun bildir” ile yaz; aynı sorunu yaşayanlar “Ben de yaşadım” diyebilsin.</p>
              <a class="side-more" href="/kronik-sorunlar">Kronik sorunlar</a>
            </section>
          ) : null}
        </aside>
      </section>
    </>
  );
}

function HowItWorks() {
  const steps: [string, string][] = [
    ["Aracını seç", "Marka ve modeli seç ya da yukarıdan ara."],
    ["Konulara yıldız ver", "Motor, şanzıman, kaporta, yakıt… bildiğin konulara 1-5 yıldız."],
    ["Karne oluşsun", "Puanlar toplanır; her modelin güçlü ve zayıf yanı görünür."],
  ];
  return (
    <aside class="how-card" aria-labelledby="how-h">
      <h2 id="how-h">Nasıl çalışır?</h2>
      <ol class="how-steps">
        {steps.map(([t, d], i) => <li><span class="how-no">{i + 1}</span><div><b>{t}</b><p>{d}</p></div></li>)}
      </ol>
      <p class="how-foot">Üyelik yok · 1 dakika</p>
    </aside>
  );
}

/** Bu ayın sıfır fiyat hareketleri: resmi listelerden derlenen gerçek veri. */
function MarketSection() {
  const m = movers();
  const up = m.up.slice(0, 4), down = m.down.slice(0, 4);
  if (!up.length && !down.length) return null;
  const list = (rows: Row[]) => (
    <ul class="mkt-list">
      {rows.map((r) => <li><a href={r.modelHref}><span>{r.brand} {r.model}</span><b>{tl(r.price)}</b><Change value={r.change} /></a></li>)}
    </ul>
  );
  return (
    <section class="wrap section" aria-labelledby="mkt-h">
      <div class="sec-head">
        <h2 id="mkt-h">Sıfır fiyatlarda bu ay</h2>
        <a href="/sifir-arac-fiyatlari">Tüm fiyatlar</a>
      </div>
      <div class="mkt-two">
        {up.length ? <div class="side-box"><h3>Zamlananlar</h3>{list(up)}</div> : null}
        {down.length ? <div class="side-box"><h3>İndirime girenler</h3>{list(down)}</div> : null}
      </div>
    </section>
  );
}

/** Sitedeki tüm puanların ortalaması ve 12 haftalık seyri. */
function IndexCard(p: { index: RatingTrend["index"] }) {
  const i = p.index;
  return (
    <aside class="index-card" aria-labelledby="idx-h">
      <div class="idx-top">
        <h2 id="idx-h">Puan endeksi</h2>
        <TrendDelta value={i.delta} />
      </div>
      {i.n && i.avg != null ? (
        <>
          <p class="idx-val"><b>{fmt1(i.avg)}</b><Stars value={i.avg} size="m" /></p>
          <Spark values={i.series} big delta={i.delta} />
          <p class="idx-axis"><span>12 hafta önce</span><span>Bugün</span></p>
          <dl class="idx-stats">
            <div><dt>Toplam puan</dt><dd>{i.n.toLocaleString("tr-TR")}</dd></div>
            <div><dt>Son 30 gün</dt><dd>{i.rn.toLocaleString("tr-TR")}</dd></div>
          </dl>
        </>
      ) : (
        <div class="idx-empty">
          <Spark values={[]} big />
          <p>Endeks ilk puanlarla oluşur.</p>
          <a class="btn btn-yellow" href="/yorum-yaz">Puan ver</a>
        </div>
      )}
    </aside>
  );
}

function MoverList(p: { title: string; rows: RatingTrend["up"] }) {
  return (
    <section>
      <h3>{p.title}</h3>
      <ol class="mover-list">
        {p.rows.map((r) => (
          <li><a href={`/${r.category}/${r.brand_slug}/${r.model_slug}`}><span>{r.brand} {r.model}</span><b>{fmt1(r.recent)}</b><TrendDelta value={r.delta} /></a></li>
        ))}
      </ol>
    </section>
  );
}

/** Puan değişimi: ▲ 0,4 / ▼ 0,3 (yıldız cinsinden). */
export function TrendDelta(p: { value: number | null }) {
  if (p.value == null) return <span class="td eq" title="Karşılaştırmak için yeterli puan yok">–</span>;
  const r = Math.round(p.value * 10) / 10;
  if (r === 0) return <span class="td eq">■ 0,0</span>;
  return <span class={`td ${r > 0 ? "up" : "dn"}`}>{r > 0 ? "▲" : "▼"} {fmt1(Math.abs(r))}</span>;
}

/** Küçük çizgi grafik: 1-5 arası değerler. Boş haftalar atlanır. */
export function Spark(p: { values: (number | null)[]; big?: boolean; delta?: number | null }) {
  const pts = p.values.map((v, i) => ({ v, i })).filter((x) => x.v != null) as { v: number; i: number }[];
  const n = Math.max(1, p.values.length - 1);
  const x = (i: number) => (i / n) * 100;
  // Dikey ölçek veriye göre: en az 1 yıldızlık aralık, böylece küçük değişimler de görünür.
  const vs = pts.map((q) => q.v);
  let lo = vs.length ? Math.min(...vs) : 1, hi = vs.length ? Math.max(...vs) : 5;
  if (hi - lo < 1) { const m = (hi + lo) / 2; lo = m - 0.5; hi = m + 0.5; }
  lo = Math.max(1, lo - 0.1); hi = Math.min(5, hi + 0.1);
  const y = (v: number) => 4 + (1 - (v - lo) / (hi - lo || 1)) * 32;
  const d = p.delta ?? (pts.length > 1 ? pts[pts.length - 1].v - pts[0].v : 0);
  const dir = Math.abs(d) < 0.05 ? 0 : Math.sign(d);
  const line = pts.map((q) => `${x(q.i).toFixed(1)},${y(q.v).toFixed(1)}`).join(" ");
  const mid = (lo + hi) / 2;
  return (
    <svg class={`spark${p.big ? " big" : ""} ${dir > 0 ? "up" : dir < 0 ? "dn" : "eq"}`} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" x2="100" y1={y(mid)} y2={y(mid)} class="spark-mid" />
      {pts.length > 1 ? (
        <>
          <polygon points={`${x(pts[0].i)},40 ${line} ${x(pts[pts.length - 1].i)},40`} class="spark-area" />
          <polyline points={line} class="spark-line" />
        </>
      ) : null}
      {pts.length ? <circle cx={x(pts[pts.length - 1].i)} cy={y(pts[pts.length - 1].v)} r="2.2" class="spark-dot" /> : null}
    </svg>
  );
}

export function CategoryGrid(p: { counts: Record<string, number> }) {
  return (
    <ul class="cat-grid icons">
      {categories.map((c) => (
        <li>
          <a href={`/${c.slug}`}>
            <Icon name={c.icon} />
            <b>{c.name}</b>
            {p.counts[c.slug] ? <small>{p.counts[c.slug].toLocaleString("tr-TR")}</small> : null}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function CategoriesPage(p: { counts: Record<string, number> }) {
  return (
    <div class="wrap page">
      <Breadcrumb items={[{ label: "Kategoriler" }]} />
      <h1 class="page-h">Tüm araç kategorileri</h1>
      <CategoryGrid counts={p.counts} />
    </div>
  );
}

export function CategoryPage(p: { cat: Category; ratings: Record<string, Rating>; latest: Review[]; helpfulMine: Record<string, number> }) {
  const n = (b: string) => p.ratings[slugify(b)]?.n ?? 0;
  const brands = Object.keys(p.cat.brands).sort((a, b) => n(b) - n(a) || a.localeCompare(b, "tr"));
  return (
    <div class="wrap page">
      <Breadcrumb items={[{ href: "/kategoriler", label: "Kategoriler" }, { label: p.cat.name }]} />
      <h1 class="page-h">{p.cat.name}</h1>
      <div class="filter-row">
        <label for="brand-filter" class="sr">Marka ara</label>
        <input id="brand-filter" type="search" placeholder="Marka ara" data-filter=".brand-grid li" />
        <a class="btn btn-ghost" href={`/puan-siralamasi?kategori=${p.cat.slug}`}>Puan sıralaması</a>
        <a class="btn btn-yellow" href={`/yorum-yaz?kategori=${p.cat.slug}`}>Puan ver</a>
      </div>
      <ul class="brand-grid">
        {brands.map((b) => (
          <li data-name={b.toLocaleLowerCase("tr")}>
            <a href={`/${p.cat.slug}/${slugify(b)}`}>
              <b>{b}</b>
              <RatingLine avg={p.ratings[slugify(b)]?.avg ?? null} n={n(b)} />
            </a>
          </li>
        ))}
      </ul>
      {p.latest.length ? (
        <section class="section">
          <h2 class="sub-h">{p.cat.short} kategorisinde son puanlar</h2>
          <div class="review-list">{p.latest.map((r) => <ReviewCard r={r} showVehicle voted={p.helpfulMine[String(r.id)] != null} />)}</div>
        </section>
      ) : null}
    </div>
  );
}

export function BrandPage(p: {
  cat: Category; brand: string; models: { name: string; slug: string; n: number; avg: number | null }[];
  stats: { overall: Rating; topics: TopicScore[] };
}) {
  const b = slugify(p.brand);
  const rateHref = `/yorum-yaz?kategori=${p.cat.slug}&marka=${encodeURIComponent(p.brand)}`;
  return (
    <div class="wrap page">
      <Breadcrumb items={[{ href: `/${p.cat.slug}`, label: p.cat.short }, { label: p.brand }]} />
      <div class="model-head">
        <div>
          <Plate as="h1" text={p.brand.toUpperCase()} size="l" />
          {p.stats.overall.n ? <p class="head-rating"><RatingLine avg={p.stats.overall.avg} n={p.stats.overall.n} size="m" /> <span>marka ortalaması</span></p> : null}
        </div>
        <div class="model-actions"><a class="btn btn-yellow" href={rateHref}>{p.brand} aracına puan ver</a></div>
      </div>
      {p.stats.overall.n ? (
        <div class="brand-card">
          <Scorecard title={`${p.brand} karnesi`} category={p.cat.slug} overall={p.stats.overall.avg} n={p.stats.overall.n} topics={p.stats.topics} rankHref={`/puan-siralamasi?kategori=${p.cat.slug}&tur=marka`} />
        </div>
      ) : null}
      {p.models.length ? (
        <>
          <div class="filter-row">
            <label for="model-filter" class="sr">Model ara</label>
            <input id="model-filter" type="search" placeholder="Model ara" data-filter=".model-grid li" />
          </div>
          <ul class="model-grid">
            {p.models.map((m) => (
              <li data-name={m.name.toLocaleLowerCase("tr")}>
                <a href={`/${p.cat.slug}/${b}/${m.slug}`}><b>{m.name}</b><RatingLine avg={m.avg} n={m.n} /></a>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Empty title={`${p.brand} için henüz model sayfası yok`} text="Kullandığın modeli yaz; ilk puanla birlikte model sayfası açılır." href={rateHref} cta="Puan ver" />
      )}
    </div>
  );
}

export function ModelPage(p: {
  cat: Category; brand: string; model: string; b: string; m: string; stats: ModelStats; reviews: Review[]; issues: Issue[];
  sort: "yeni" | "faydali"; ownerMine?: number; againMine?: number; helpfulMine: Record<string, number>; metooMine: Record<string, number>;
  pkgs: Row[]; history: ModelHistory | null; formTime: string; mine?: MyRating;
}) {
  const name = `${p.brand} ${p.model}`;
  const writeHref = `/yorum-yaz?kategori=${p.cat.slug}&marka=${encodeURIComponent(p.brand)}&model=${encodeURIComponent(p.model)}`;
  const here = modelHref(p.cat.slug, p.b, p.m);
  const cheapest = p.pkgs.length ? p.pkgs.reduce((a, r) => (r.price < a.price ? r : a)) : null;
  const ed = editorFor(p.b, p.m);
  const first = p.history?.generations[0];
  const current = p.history?.generations.find((g) => g.to == null);
  return (
    <div class="wrap page">
      <Breadcrumb items={[{ href: `/${p.cat.slug}`, label: p.cat.short }, { href: `/${p.cat.slug}/${p.b}`, label: p.brand }, { label: p.model }]} />
      <div class="model-head">
        <div>
          <Plate as="h1" text={name.toUpperCase()} size="l" />
          {p.stats.reviews ? <p class="head-rating"><RatingLine avg={p.stats.overall} n={p.stats.reviews} size="m" /> <a href="#karne-h">karneyi gör</a></p> : null}
          <QuickStars target={`${p.cat.slug}/${p.b}/${p.m}`} mine={p.mine} reload detailHref={writeHref} />
        </div>
        <div class="model-actions">
          <a class="btn btn-yellow" href={writeHref}>Puan ver</a>
          <button class="btn btn-ghost" type="button" data-share={name}>Paylaş</button>
        </div>
      </div>
      {first || cheapest ? (
        <p class="model-facts">
          {first ? <span>Üretim: <b>{first.from}'dan beri</b></span> : null}
          {current ? <span>Satıştaki kasa: <b>{current.name}</b></span> : null}
          {cheapest ? <span>Sıfır fiyatı: <b>{tl(cheapest.price)}'den</b> <Change value={cheapest.change} /></span> : null}
        </p>
      ) : null}
      <nav class="tabs" aria-label="Bölümler">
        <a href="#genel">Puanlar</a>
        {ed ? <a href="#editor">Editör puanı</a> : null}
        {p.pkgs.length ? <a href="#paketler">Fiyatlar</a> : null}
        {p.history ? <a href="#kasa">Kasa geçmişi</a> : null}
        <a href="#yorumlar">Yorumlar ({p.stats.written})</a>
        <a href="#sorunlar">Kronik sorunlar ({p.issues.length})</a>
      </nav>

      <div class="model-top" id="genel">
        <Scorecard title={`${p.model} karnesi`} category={p.cat.slug} overall={p.stats.overall} n={p.stats.reviews} dist={p.stats.dist} topics={p.stats.topics}
          usageLabel={p.cat.usageLabel} usageUnit={p.cat.usageUnit} usage={p.stats.usage} usageCount={p.stats.usageCount} rateHref={writeHref}
          rankHref={`/puan-siralamasi?kategori=${p.cat.slug}`} />
        <PollWidget cat={p.cat.slug} b={p.b} m={p.m} name={p.model} poll={p.stats} mineOwner={p.ownerMine} mineAgain={p.againMine} />
      </div>

      {ed ? <EditorCard e={ed} category={p.cat.slug} name={name} /> : null}

      {p.pkgs.length ? (
        <section class="sec" id="paketler">
          <h2>Paketler ve fiyatlar</h2>
          <table class="pk">
            <thead><tr><th>Paket</th><th class="num">Fiyat</th></tr></thead>
            <tbody>
              {[...p.pkgs].sort((a, b) => a.price - b.price).map((r) => (
                <tr>
                  <td><b>{r.trim}</b><small>{r.engine} · {r.fuel} · {r.gearbox}</small></td>
                  <td class="num"><b>{tl(r.price)}</b><small><Change value={r.change} /></small></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p class="src-note">Tavsiye edilen anahtar teslim liste fiyatları. <a href="/sifir-arac-fiyatlari">Tüm sıfır fiyatlar</a></p>
        </section>
      ) : null}

      {p.history ? <Timeline h={p.history} /> : null}

      <div class="two-col model-body">
        <section aria-labelledby="yorumlar">
          <div class="sec-head">
            <h2 id="yorumlar">Puanlar ve yorumlar <span class="count">{p.reviews.length}</span></h2>
            {p.reviews.length > 1 ? (
              <div class="sort" role="group" aria-label="Sırala">
                <a href={`${here}?sira=faydali#yorumlar`} aria-current={p.sort === "faydali" ? "true" : undefined}>En faydalı</a>
                <a href={`${here}?sira=yeni#yorumlar`} aria-current={p.sort === "yeni" ? "true" : undefined}>En yeni</a>
              </div>
            ) : null}
          </div>
          {p.reviews.length ? (
            <div class="review-list">{p.reviews.map((r) => <ReviewCard r={r} voted={p.helpfulMine[String(r.id)] != null} />)}</div>
          ) : (
            <Empty title={`${name} için ilk puanı sen ver`} text="Motoruna, şanzımanına, kaportasına ayrı ayrı yıldız ver. İstersen birkaç cümle de yaz." href={writeHref} cta="Puan ver" />
          )}
        </section>

        <aside class="side" id="sorunlar">
          <section class="side-box" aria-labelledby="iss-h">
            <h2 id="iss-h">Kronik sorunlar</h2>
            {p.issues.length ? (
              <ul class="issue-list">{p.issues.map((i) => <IssueRow i={i} voted={p.metooMine[String(i.id)] != null} />)}</ul>
            ) : (
              <p class="empty-mini">Bildirilmiş sorun yok.</p>
            )}
            <details class="report" id="sorun-bildir">
              <summary class="btn btn-ghost">Sorun bildir</summary>
            <form class="form compact-form" method="post" action="/sorun">
              <input type="hidden" name="kategori" value={p.cat.slug} />
              <input type="hidden" name="marka" value={p.brand} />
              <input type="hidden" name="model" value={p.model} />
              <FormGuard t={p.formTime} />
              <label>Sorun ne?<input name="baslik" required minlength={6} maxlength={90} placeholder="Örn. Soğukta vites geçişleri sertleşiyor" /></label>
              <label><span class="lbl">Ayrıntı <span class="opt">(isteğe bağlı)</span></span><textarea name="aciklama" rows={3} maxlength={600} /></label>
              <div class="row2">
                <label>Kaç km'de?<input name="km" inputmode="numeric" pattern="[0-9. ]*" maxlength={9} placeholder="85000" /></label>
                <label>Rumuz<input name="rumuz" required minlength={2} maxlength={30} /></label>
              </div>
              <label class="check"><input type="checkbox" name="onay" required /> <span><a href="/kurallar">Kuralları</a> ve <a href="/gizlilik">KVKK metnini</a> okudum.</span></label>
              <button class="btn btn-blue" type="submit">Sorunu bildir</button>
            </form>
            </details>
          </section>
        </aside>
      </div>
    </div>
  );
}

const bodyIcon = (b: string) => (b === "sedan" ? "otomobil" : b);

export function Timeline(p: { h: ModelHistory }) {
  const gens = p.h.generations;
  const nowY = new Date().getFullYear();
  const start = Math.min(...gens.map((g) => g.from)) - 2;
  const end = nowY + 7;
  const x = (y: number) => ((y - start) / (end - start)) * 100;
  const ticks: number[] = [];
  for (let y = Math.ceil(start / 5) * 5; y <= end; y += 5) ticks.push(y);
  return (
    <section class="tl-wrap" id="kasa">
      <h2>Kasa geçmişi</h2>
      <div class="tl-scroll">
        <div class="tl">
          <div class="tl-axis" />
          {ticks.map((y) => <><span class="tl-tick" style={`left:${x(y)}%`} /><span class="tl-year" style={`left:${x(y)}%`}>{y}</span></>)}
          {gens.map((g, i) => {
            const next = gens[i + 1]?.from ?? end;
            return (
              <div class={`tl-gen${g.to == null ? " now" : ""}`} style={`left:${x(g.from)}%;width:${x(next) - x(g.from)}%`}>
                <h3>{g.name}{g.to == null ? <span class="tl-now">satışta</span> : null}</h3>
                <p class="yrs">{g.from}–{g.to ?? ""}</p>
                {gens.length <= 8 ? <ul>{g.bodies.map((b) => <li><Icon name={bodyIcon(b.body)} />{b.label}{b.year ? ` · ${b.year}` : ""}</li>)}</ul> : <Icon name={bodyIcon(g.bodies[0].body)} />}
              </div>
            );
          })}
          {(p.h.events ?? []).map((e) => <div class="tl-ev" style={`left:${x(e.year)}%`}>{e.year}<br />{e.label}</div>)}
        </div>
      </div>
      {p.h.sources.length ? <p class="src-note">Kaynak: {p.h.sources.map((u, i) => <>{i ? ", " : ""}<a href={u} rel="nofollow noopener" target="_blank">{new URL(u).hostname.replace("www.", "")}</a></>)}</p> : null}
    </section>
  );
}

/** Bot tuzağı: görünmez alan + formun açıldığı zaman. */
export function FormGuard(p: { t: string }) {
  return (
    <>
      <div class="hp" aria-hidden="true"><label>Web sitesi<input name="website" tabindex={-1} autocomplete="off" /></label></div>
      <input type="hidden" name="t" value={p.t} />
    </>
  );
}

export function Empty(p: { title: string; text: string; href?: string; cta?: string }) {
  return (
    <div class="empty">
      <h3>{p.title}</h3>
      <p>{p.text}</p>
      {p.href ? <a class="btn btn-yellow" href={p.href}>{p.cta}</a> : null}
    </div>
  );
}

export function WritePage(p: { cat: Category; brand: string; model: string; error?: string; values?: Record<string, string>; formTime: string }) {
  const v = p.values ?? {};
  const brands = Object.keys(p.cat.brands).sort((a, b) => a.localeCompare(b, "tr"));
  const models = p.brand ? modelsFor(p.cat, p.brand) : [];
  const modelInList = !p.model || models.includes(p.model);
  const year = new Date().getFullYear();
  const topics = topicsFor(p.cat.slug);
  return (
    <div class="wrap page narrow">
      <Breadcrumb items={[{ label: "Puan ver" }]} />
      <h1 class="page-h">Aracına puan ver</h1>
      <p class="page-lead">Üyelik gerekmez. Genel puanı ver, sonra bildiğin konulara 1'den 5'e yıldız ver. Yorum yazmak isteğe bağlı.</p>
      {p.error ? <p class="form-error" role="alert">{p.error}</p> : null}
      <form class="form" method="post" action="/yorum" id="write-form" data-min-topics={String(MIN_TOPICS)}>
        <FormGuard t={p.formTime} />
        <fieldset class="block">
          <legend>Araç</legend>
          <label>Kategori
            <select name="kategori" id="f-cat" required>
              {categories.map((c) => <option value={c.slug} selected={c.slug === p.cat.slug}>{c.name}</option>)}
            </select>
          </label>
          <div class="row2">
            <label>Marka
              <select name="marka" id="f-brand" required>
                <option value="">Seç</option>
                {brands.map((b) => <option selected={b === p.brand}>{b}</option>)}
              </select>
            </label>
            <label>Model
              <select name="model" id="f-model" required={modelInList}>
                <option value="">{models.length ? "Seç" : "Önce marka seç"}</option>
                {models.map((m) => <option selected={m === p.model}>{m}</option>)}
                <option value="__diger" selected={!modelInList}>Listede yok, kendim yazacağım</option>
              </select>
            </label>
          </div>
          <label class={`free-model${modelInList ? " is-hidden" : ""}`} id="f-free-wrap">Model adı
            <input name="model_serbest" id="f-free" maxlength={60} value={modelInList ? "" : p.model} placeholder="Örn. PCX 125" />
          </label>
          <div class="row3">
            <label>Model yılı<input name="yil" inputmode="numeric" pattern="[0-9]{4}" maxlength={4} placeholder={String(year - 3)} value={v.yil ?? ""} /></label>
            <label>Kilometre / çalışma saati<input name="km" inputmode="numeric" pattern="[0-9. ]*" maxlength={9} placeholder="60000" value={v.km ?? ""} /></label>
            <label id="f-usage-wrap" class={p.cat.usageLabel ? "" : "is-hidden"}><span id="f-usage-label">{p.cat.usageLabel ?? "Tüketim"} {p.cat.usageUnit ? `(${p.cat.usageUnit})` : ""}</span><input name="tuketim" inputmode="decimal" maxlength={6} placeholder="6,5" value={v.tuketim ?? ""} /></label>
          </div>
        </fieldset>

        <fieldset class="block">
          <legend>Genel puan</legend>
          <StarInput name="genel" label="Bu araca genel olarak kaç yıldız verirsin?" value={v.genel} big />
        </fieldset>

        <fieldset class="block">
          <legend>Konu konu puanla</legend>
          <p class="block-note">En az {MIN_TOPICS} konuya yıldız ver. Bilmediğin konuyu “Bilmiyorum”da bırak. <span class="topic-count" aria-live="polite" /></p>
          <div class="topic-grid" id="f-topics">
            {topics.map((t) => <StarInput name={`k_${t.key}`} label={t.label} hint={t.hint} value={v[`k_${t.key}`]} optional />)}
          </div>
          <fieldset class="again-field">
            <legend>Tekrar alır mıydın?</legend>
            <label><input type="radio" name="tekrar" value="1" required checked={v.tekrar === "1"} /><span>Evet, alırım</span></label>
            <label><input type="radio" name="tekrar" value="0" checked={v.tekrar === "0"} /><span>Hayır, almam</span></label>
          </fieldset>
        </fieldset>

        <fieldset class="block">
          <legend>Yorumun <span class="opt">(isteğe bağlı)</span></legend>
          <label><span class="lbl">Tek cümleyle özetle</span><input name="baslik" maxlength={90} placeholder="Örn. Motoru sağlam, şanzımanı 80 binde yenilendi" value={v.baslik ?? ""} /></label>
          <label><span class="lbl">Anlat</span>
            <textarea name="metin" maxlength={4000} rows={6} placeholder="Ne kadar süredir kullanıyorsun? Puanlarını neden böyle verdin? Serviste ne yaşadın?">{v.metin ?? ""}</textarea>
            <small class="counter" data-count-for="metin">Yazarsan en az 20 karakter</small>
          </label>
        </fieldset>

        <fieldset class="block">
          <legend>Gönder</legend>
          <label>Rumuz<input name="rumuz" required minlength={2} maxlength={30} placeholder="Örn. Mert34" value={v.rumuz ?? ""} /></label>
          <label class="check"><input type="checkbox" name="onay" required /> <span>Bu aracı gerçekten kullandım. <a href="/kurallar">Topluluk kurallarını</a> ve <a href="/gizlilik">KVKK metnini</a> okudum.</span></label>
        </fieldset>
        <button class="btn btn-blue btn-big" type="submit">Puanımı gönder</button>
      </form>
    </div>
  );
}

/** Sıralama listesi: sıra, araç, yıldız, ortalama, puan sayısı. */
export function RankList(p: { rows: RankRow[]; by: "model" | "marka" }) {
  return (
    <ol class="rank">
      {p.rows.map((r, i) => {
        const href = p.by === "marka" ? `/${r.category}/${r.brand_slug}` : `/${r.category}/${r.brand_slug}/${r.model_slug}`;
        return (
          <li>
            <a href={href}>
              <span class="rank-no">{i + 1}</span>
              <span class="rank-name"><b>{r.brand}</b>{p.by === "model" ? ` ${r.model}` : ""}</span>
              <Stars value={r.avg} size="s" />
              <b class="rank-val">{fmt1(r.avg)}</b>
              <small class="rank-n">{r.n} puan</small>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export function RankingPage(p: { cat: Category; topic: string; by: "model" | "marka"; rows: RankRow[] }) {
  const topics = topicsFor(p.cat.slug);
  const topicName = p.topic === "genel" ? "Genel puan" : topics.find((t) => t.key === p.topic)?.label ?? "";
  const q = (o: { kategori?: string; konu?: string; tur?: string }) => {
    const kategori = o.kategori ?? p.cat.slug, konu = o.konu ?? p.topic, tur = o.tur ?? p.by;
    return `/puan-siralamasi?kategori=${kategori}${konu !== "genel" ? `&konu=${konu}` : ""}${tur === "marka" ? "&tur=marka" : ""}`;
  };
  return (
    <div class="wrap page">
      <Breadcrumb items={[{ label: "Puan sıralaması" }]} />
      <h1 class="page-h">Puan sıralaması</h1>
      <p class="page-lead">Sahiplerinin verdiği yıldızlara göre. Az puan alan araçlar tek bir 5 yıldızla zirveye çıkmasın diye sıralamada puan sayısı da hesaba katılır.</p>
      <form class="rank-filter" method="get" action="/puan-siralamasi">
        <label>Kategori
          <select name="kategori" data-autosubmit>
            {categories.map((c) => <option value={c.slug} selected={c.slug === p.cat.slug}>{c.name}</option>)}
          </select>
        </label>
        <label>Konu
          <select name="konu" data-autosubmit>
            <option value="genel" selected={p.topic === "genel"}>Genel puan</option>
            {topics.map((t) => <option value={t.key} selected={t.key === p.topic}>{t.label}</option>)}
          </select>
        </label>
        <div class="seg-chips" role="group" aria-label="Neye göre">
          <a class={p.by === "model" ? "on" : ""} href={q({ tur: "model" })}>Modeller</a>
          <a class={p.by === "marka" ? "on" : ""} href={q({ tur: "marka" })}>Markalar</a>
        </div>
        {p.by === "marka" ? <input type="hidden" name="tur" value="marka" /> : null}
        <noscript><button class="btn btn-blue" type="submit">Göster</button></noscript>
      </form>
      <h2 class="sub-h">{p.cat.name} · {topicName}</h2>
      {p.rows.length ? (
        <RankList rows={p.rows} by={p.by} />
      ) : (
        <Empty title="Bu konuda henüz puan yok" text="Kullandığın aracın bu konusuna yıldız ver; sıralama ilk puanla oluşur." href={`/yorum-yaz?kategori=${p.cat.slug}`} cta="Puan ver" />
      )}
    </div>
  );
}

export function ListPage(p: { title: string; lead: string; reviews?: Review[]; issues?: Issue[]; helpfulMine?: Record<string, number>; metooMine?: Record<string, number> }) {
  return (
    <div class="wrap page">
      <Breadcrumb items={[{ label: p.title }]} />
      <h1 class="page-h">{p.title}</h1>
      <p class="page-lead">{p.lead}</p>
      {p.reviews ? (p.reviews.length ? <div class="review-list wide">{p.reviews.map((r) => <ReviewCard r={r} showVehicle voted={p.helpfulMine?.[String(r.id)] != null} />)}</div> : <Empty title="Henüz puan yok" text="İlk puanı sen ver." href="/yorum-yaz" cta="Puan ver" />) : null}
      {p.issues ? (p.issues.length ? <ul class="issue-list wide">{p.issues.map((i) => <IssueRow i={i} showVehicle voted={p.metooMine?.[String(i.id)] != null} />)}</ul> : <Empty title="Henüz sorun bildirilmedi" text="Aracında tekrarlayan bir arıza varsa model sayfasından bildir." href="/kategoriler" cta="Aracımı bul" />) : null}
    </div>
  );
}

export function SearchPage(p: { q: string; hits: { cat: Category; brand: string; model?: string; href: string }[] }) {
  return (
    <div class="wrap page">
      <Breadcrumb items={[{ label: "Arama" }]} />
      <h1 class="page-h">{p.q ? `“${p.q}” için sonuçlar` : "Araç ara"}</h1>
      <form class="plate-search inline" action="/ara" method="get" role="search">
        <label class="sr" for="sq">Marka veya model</label>
        <span class="plate-tr" aria-hidden="true">TR</span>
        <input id="sq" name="q" type="search" value={p.q} placeholder="Marka veya model" autofocus />
        <button class="btn btn-blue" type="submit">Ara</button>
      </form>
      {p.q ? (
        p.hits.length ? (
          <ul class="hits">{p.hits.map((h) => <li><a href={h.href}><b>{h.brand}{h.model ? ` ${h.model}` : ""}</b><span>{h.cat.short}</span></a></li>)}</ul>
        ) : (
          <Empty title="Bu isimle bir araç bulamadık" text="Yazımı kontrol et ya da kategoriden markanı seç. Listede olmayan bir modelse puan verirken adını kendin girebilirsin." href="/yorum-yaz" cta="Puan ver" />
        )
      ) : null}
    </div>
  );
}

export function TextPage(p: { title: string; paras: string[] }) {
  return (
    <div class="wrap page narrow prose">
      <Breadcrumb items={[{ label: p.title }]} />
      <h1 class="page-h">{p.title}</h1>
      {p.paras.map((t) => <p>{t}</p>)}
    </div>
  );
}
