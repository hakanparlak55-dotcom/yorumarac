import type { Db } from "./sql.js";

export type Review = {
  id: number; category: string; brand: string; brand_slug: string; model: string; model_slug: string;
  year: number | null; km: number | null; nickname: string; city: string; title: string; body: string;
  pros: string; cons: string; usage_value: number | null; s_comfort: number; s_economy: number;
  s_reliability: number; s_cost: number; buy_again: number | null; helpful: number; created_at: number;
  /** Genel puan, 1-5 yıldız. */
  overall: number | null;
  /** Konu yıldızları (sayfaya basılmadan önce eklenir). */
  scores?: Record<string, number>;
};
export type TopicScore = { topic: string; avg: number; n: number };
export type Rating = { avg: number | null; n: number };
export type Issue = {
  id: number; category: string; brand: string; brand_slug: string; model: string; model_slug: string;
  title: string; body: string; km: number | null; nickname: string; me_too: number; created_at: number;
};
export type ModelStats = {
  /** Puan veren kişi sayısı. */
  reviews: number;
  /** Yazılı yorum bırakanlar. */
  written: number;
  overall: number | null;
  /** 1..5 yıldız dağılımı: dist[0] = 1 yıldız sayısı. */
  dist: number[];
  topics: TopicScore[];
  usage: number | null; usageCount: number; againYes: number; againNo: number;
  /** "Sende var mı?" cevapları. */
  ownerYes: number; ownerNo: number;
  /** "Alır mıydın?" cevaplarından aracı olduğunu söyleyenlerinki. */
  ownersBuyYes: number; ownersBuyTotal: number;
};

export const modelKey = (category: string, brandSlug: string, modelSlug: string) => `${category}/${brandSlug}/${modelSlug}`;
export const now = () => Math.floor(Date.now() / 1000);

export async function recentReviews(db: Db, limit = 12, category?: string) {
  const sql = category
    ? "SELECT * FROM ya_reviews WHERE status='live' AND kind='full' AND category=? ORDER BY created_at DESC LIMIT ?"
    : "SELECT * FROM ya_reviews WHERE status='live' AND kind='full' ORDER BY created_at DESC LIMIT ?";
  const stmt = category ? db.prepare(sql).bind(category, limit) : db.prepare(sql).bind(limit);
  return (await stmt.all<Review>()).results;
}

export async function modelReviews(db: Db, cat: string, b: string, m: string, sort: "yeni" | "faydali") {
  const order = sort === "faydali" ? "helpful DESC, created_at DESC" : "created_at DESC";
  return (await db.prepare(`SELECT * FROM ya_reviews WHERE status='live' AND kind='full' AND category=? AND brand_slug=? AND model_slug=? ORDER BY ${order} LIMIT 100`).bind(cat, b, m).all<Review>()).results;
}

export async function modelIssues(db: Db, cat: string, b: string, m: string) {
  return (await db.prepare("SELECT * FROM ya_issues WHERE status='live' AND category=? AND brand_slug=? AND model_slug=? ORDER BY me_too DESC, created_at DESC LIMIT 50").bind(cat, b, m).all<Issue>()).results;
}

export async function topIssues(db: Db, limit = 6) {
  return (await db.prepare("SELECT * FROM ya_issues WHERE status='live' ORDER BY me_too DESC, created_at DESC LIMIT ?").bind(limit).all<Issue>()).results;
}

export async function modelStats(db: Db, cat: string, b: string, m: string): Promise<ModelStats> {
  const [agg, dist, topics, poll] = await db.batch([
    db.prepare(`SELECT COUNT(*)::int AS reviews, COUNT(*) FILTER (WHERE body <> '')::int AS written, AVG(overall)::float8 AS overall, AVG(usage_value)::float8 AS usage, COUNT(usage_value)::int AS "usageCount" FROM ya_reviews WHERE status='live' AND category=? AND brand_slug=? AND model_slug=?`).bind(cat, b, m),
    db.prepare(`SELECT overall AS s, COUNT(*)::int AS n FROM ya_reviews WHERE status='live' AND category=? AND brand_slug=? AND model_slug=? AND overall IS NOT NULL GROUP BY overall`).bind(cat, b, m),
    topicQuery(db, "s.category=? AND s.brand_slug=? AND s.model_slug=?", [cat, b, m]),
    pollQuery(db, modelKey(cat, b, m)),
  ]);
  const a = (agg.results[0] ?? {}) as Record<string, number | null>;
  const d = [0, 0, 0, 0, 0];
  for (const r of dist.results) { const k = Number(r.s); if (k >= 1 && k <= 5) d[k - 1] = Number(r.n); }
  return {
    reviews: Number(a.reviews ?? 0), written: Number(a.written ?? 0), overall: a.overall ?? null, dist: d,
    topics: topics.results as TopicScore[],
    usage: a.usage ?? null, usageCount: Number(a.usageCount ?? 0), ...pollCounts(poll.results),
  };
}

/** Konu ortalamaları; yalnızca yayında olan değerlendirmeler sayılır. */
function topicQuery(db: Db, where: string, params: unknown[]) {
  return db.prepare(
    `SELECT s.topic, AVG(s.stars)::float8 AS avg, COUNT(*)::int AS n FROM ya_scores s
     JOIN ya_reviews r ON r.id = s.review_id AND r.status='live' WHERE ${where} GROUP BY s.topic`,
  ).bind(...params);
}

/** Kartlarda gösterilecek konu yıldızları: yorum id → konu → yıldız. */
export async function reviewScores(db: Db, ids: number[]) {
  const out: Record<number, Record<string, number>> = {};
  if (!ids.length) return out;
  const rows = (await db.prepare(`SELECT review_id, topic, stars FROM ya_scores WHERE review_id IN (${ids.map(() => "?").join(",")})`).bind(...ids).all<{ review_id: number; topic: string; stars: number }>()).results;
  for (const r of rows) (out[r.review_id] ??= {})[r.topic] = r.stars;
  return out;
}

/** Yorum listesine konu yıldızlarını ekler. */
export async function withScores(db: Db, reviews: Review[]) {
  const map = await reviewScores(db, reviews.map((r) => r.id));
  for (const r of reviews) r.scores = map[r.id] ?? {};
  return reviews;
}

/** Marka sayfası: markanın genel ortalaması, konu ortalamaları ve model başına puan. */
export async function brandStats(db: Db, cat: string, b: string) {
  const [agg, topics, models] = await db.batch([
    db.prepare("SELECT AVG(overall)::float8 AS avg, COUNT(overall)::int AS n FROM ya_reviews WHERE status='live' AND category=? AND brand_slug=?").bind(cat, b),
    topicQuery(db, "s.category=? AND s.brand_slug=?", [cat, b]),
    db.prepare("SELECT model_slug AS slug, AVG(overall)::float8 AS avg, COUNT(overall)::int AS n FROM ya_reviews WHERE status='live' AND category=? AND brand_slug=? GROUP BY model_slug").bind(cat, b),
  ]);
  const a = (agg.results[0] ?? {}) as { avg: number | null; n: number };
  const byModel: Record<string, Rating> = {};
  for (const r of models.results as { slug: string; avg: number | null; n: number }[]) byModel[r.slug] = { avg: r.avg, n: r.n };
  return { overall: { avg: a.avg ?? null, n: Number(a.n ?? 0) } as Rating, topics: topics.results as TopicScore[], byModel };
}

/** Kategori sayfası: marka başına genel puan. */
export async function brandRatings(db: Db, cat: string) {
  const rows = (await db.prepare("SELECT brand_slug AS slug, AVG(overall)::float8 AS avg, COUNT(overall)::int AS n FROM ya_reviews WHERE status='live' AND category=? GROUP BY brand_slug").bind(cat).all<{ slug: string; avg: number | null; n: number }>()).results;
  return Object.fromEntries(rows.map((r) => [r.slug, { avg: r.avg, n: r.n } as Rating]));
}

export type RankRow = { brand: string; brand_slug: string; model: string; model_slug: string; category: string; avg: number; n: number };

/** Puan sıralaması: topic = "genel" ise genel puan, değilse o konunun yıldızları. by = model ya da marka. */
export async function ranking(db: Db, cat: string, topic: string, by: "model" | "marka", limit = 50) {
  const group = by === "marka" ? "r.category, r.brand, r.brand_slug" : "r.category, r.brand, r.brand_slug, r.model_slug";
  const modelCols = by === "marka" ? "'' AS model, '' AS model_slug" : "MIN(r.model) AS model, r.model_slug";
  const sql = topic === "genel"
    ? `SELECT r.category, r.brand, r.brand_slug, ${modelCols}, AVG(r.overall)::float8 AS avg, COUNT(*)::int AS n FROM ya_reviews r WHERE r.status='live' AND r.category=? AND r.overall IS NOT NULL GROUP BY ${group}`
    : `SELECT r.category, r.brand, r.brand_slug, ${modelCols}, AVG(s.stars)::float8 AS avg, COUNT(*)::int AS n FROM ya_scores s JOIN ya_reviews r ON r.id=s.review_id AND r.status='live' WHERE s.category=? AND s.topic=? GROUP BY ${group}`;
  const stmt = topic === "genel" ? db.prepare(sql).bind(cat) : db.prepare(sql).bind(cat, topic);
  const rows = (await stmt.all<RankRow>()).results;
  // Az puanlı araçlar tek bir 5 yıldızla zirveye çıkmasın: ortalama, birkaç orta (3) puanla dengelenerek sıralanır.
  const w = (r: RankRow) => (r.avg * r.n + 3 * 3) / (r.n + 3);
  return rows.sort((x, y) => w(y) - w(x) || y.n - x.n).slice(0, limit);
}

/** İki soru: 'owner' (sende var mı?) ve 'again' (alır mıydın?). Aynı cihazın iki cevabı eşleştirilir. */
function pollQuery(db: Db, key: string) {
  return db.prepare(
    `SELECT 'owner' AS q, value AS v, -1 AS owner, COUNT(*)::int AS n FROM ya_votes WHERE kind='owner' AND target=? GROUP BY value
     UNION ALL
     SELECT 'again', a.value, COALESCE(o.value, -1), COUNT(*)::int FROM ya_votes a
       LEFT JOIN ya_votes o ON o.kind='owner' AND o.target=a.target AND o.voter=a.voter
       WHERE a.kind='again' AND a.target=? GROUP BY a.value, o.value`,
  ).bind(key, key);
}

function pollCounts(rows: Record<string, unknown>[]) {
  const out = { againYes: 0, againNo: 0, ownerYes: 0, ownerNo: 0, ownersBuyYes: 0, ownersBuyTotal: 0 };
  for (const r of rows) {
    const v = Number(r.v), n = Number(r.n), owner = Number(r.owner);
    if (r.q === "owner") { if (v === 1) out.ownerYes += n; else out.ownerNo += n; continue; }
    if (v === 1) out.againYes += n; else out.againNo += n;
    if (owner === 1) { out.ownersBuyTotal += n; if (v === 1) out.ownersBuyYes += n; }
  }
  return out;
}

export async function pollStats(db: Db, key: string) {
  return pollCounts((await pollQuery(db, key).all()).results);
}

/** Kategori içindeki marka başına yorum sayısı. */
export async function brandCounts(db: Db, cat: string) {
  const rows = (await db.prepare("SELECT brand_slug AS slug, COUNT(*)::int AS n FROM ya_reviews WHERE status='live' AND category=? GROUP BY brand_slug").bind(cat).all<{ slug: string; n: number }>()).results;
  return Object.fromEntries(rows.map((r) => [r.slug, r.n]));
}

/** Marka içindeki model başına yorum sayısı ve sitede görülen serbest model adları. */
export async function modelCounts(db: Db, cat: string, b: string) {
  const rows = (await db.prepare("SELECT MIN(model) AS model, model_slug AS slug, COUNT(*)::int AS n FROM ya_reviews WHERE status='live' AND category=? AND brand_slug=? GROUP BY model_slug").bind(cat, b).all<{ model: string; slug: string; n: number }>()).results;
  return rows;
}

export async function categoryCounts(db: Db) {
  const rows = (await db.prepare("SELECT category AS slug, COUNT(*)::int AS n FROM ya_reviews WHERE status='live' GROUP BY category").all<{ slug: string; n: number }>()).results;
  return Object.fromEntries(rows.map((r) => [r.slug, r.n]));
}

export async function siteTotals(db: Db) {
  const [r, i, v] = await db.batch([
    db.prepare("SELECT COUNT(*)::int AS n FROM ya_reviews WHERE status='live'"),
    db.prepare("SELECT COUNT(*)::int AS n FROM ya_issues WHERE status='live'"),
    db.prepare("SELECT COUNT(*)::int AS n FROM ya_votes"),
  ]);
  const n = (x: { results: unknown[] }) => Number((x.results[0] as { n: number } | undefined)?.n ?? 0);
  return { reviews: n(r), issues: n(i), votes: n(v) };
}

/** "Tekrar alır mısın" oylarında en çok oy alan modeller. */
export async function againBoard(db: Db, limit = 6) {
  return (await db.prepare("SELECT target, SUM(CASE WHEN value=1 THEN 1 ELSE 0 END)::int AS yes, COUNT(*)::int AS total FROM ya_votes WHERE kind='again' GROUP BY target ORDER BY total DESC LIMIT ?").bind(limit).all<{ target: string; yes: number; total: number }>()).results;
}

/** Bu cihazın verdiği oylar: hedef → değer. */
export async function myVotes(db: Db, voter: string, kind: string, targets: string[]) {
  if (!targets.length) return {} as Record<string, number>;
  const marks = targets.map(() => "?").join(",");
  const rows = (await db.prepare(`SELECT target, value FROM ya_votes WHERE kind=? AND voter=? AND target IN (${marks})`).bind(kind, voter, ...targets).all<{ target: string; value: number }>()).results;
  return Object.fromEntries(rows.map((r) => [r.target, r.value]));
}

// ---------- Puan trendi (ana sayfa) ----------

const WEEK = 7 * 86400;
export const TREND_WEEKS = 12;

export type TrendModel = {
  category: string; brand: string; brand_slug: string; model: string; model_slug: string;
  avg: number; n: number; recent: number | null; rn: number; prior: number | null; pn: number;
  /** Son 30 günün ortalaması ile öncesinin farkı; iki tarafta da en az 2 puan yoksa null. */
  delta: number | null;
  /** Haftalık birikimli ortalama (en eski → bugün); o haftaya kadar puan yoksa null. */
  series: (number | null)[];
};
export type TopicTrend = { topic: string; avg: number; n: number; delta: number | null };

/** Haftalık sayımlardan birikimli ortalama serisi: her hafta sonundaki genel ortalama. */
function cumulative(rows: { wk: number; s: number; c: number }[]) {
  const sum = new Array(TREND_WEEKS).fill(0), cnt = new Array(TREND_WEEKS).fill(0);
  let s0 = 0, c0 = 0;
  for (const r of rows) {
    const i = TREND_WEEKS - 1 + Number(r.wk); // wk: 0 = bu hafta, -1 = geçen hafta...
    if (i < 0) { s0 += Number(r.s); c0 += Number(r.c); } else if (i < TREND_WEEKS) { sum[i] += Number(r.s); cnt[i] += Number(r.c); }
  }
  const out: (number | null)[] = [];
  for (let i = 0; i < TREND_WEEKS; i++) { s0 += sum[i]; c0 += cnt[i]; out.push(c0 ? s0 / c0 : null); }
  return out;
}

const delta = (recent: number | null, rn: number, prior: number | null, pn: number) =>
  recent != null && prior != null && rn >= 2 && pn >= 2 ? recent - prior : null;

export async function ratingTrend(db: Db) {
  const t = now(), cut = t - 30 * 86400;
  const wk = `FLOOR((created_at - ${t}) / ${WEEK}.0)::int`;
  const [models, site, siteAgg, topics] = await db.batch([
    db.prepare(`SELECT category, brand, brand_slug, MIN(model) AS model, model_slug, AVG(overall)::float8 AS avg, COUNT(*)::int AS n,
      (AVG(overall) FILTER (WHERE created_at > ?))::float8 AS recent, (COUNT(*) FILTER (WHERE created_at > ?))::int AS rn,
      (AVG(overall) FILTER (WHERE created_at <= ?))::float8 AS prior, (COUNT(*) FILTER (WHERE created_at <= ?))::int AS pn
      FROM ya_reviews WHERE status='live' AND overall IS NOT NULL GROUP BY category, brand, brand_slug, model_slug
      HAVING COUNT(*) FILTER (WHERE created_at > ?) > 0`).bind(cut, cut, cut, cut, cut),
    db.prepare(`SELECT ${wk} AS wk, SUM(overall)::int AS s, COUNT(*)::int AS c FROM ya_reviews WHERE status='live' AND overall IS NOT NULL GROUP BY 1`),
    db.prepare(`SELECT AVG(overall)::float8 AS avg, COUNT(*)::int AS n, (AVG(overall) FILTER (WHERE created_at > ?))::float8 AS recent, (COUNT(*) FILTER (WHERE created_at > ?))::int AS rn,
      (AVG(overall) FILTER (WHERE created_at <= ?))::float8 AS prior, (COUNT(*) FILTER (WHERE created_at <= ?))::int AS pn FROM ya_reviews WHERE status='live' AND overall IS NOT NULL`).bind(cut, cut, cut, cut),
    db.prepare(`SELECT s.topic, AVG(s.stars)::float8 AS avg, COUNT(*)::int AS n,
      (AVG(s.stars) FILTER (WHERE r.created_at > ?))::float8 AS recent, (COUNT(*) FILTER (WHERE r.created_at > ?))::int AS rn,
      (AVG(s.stars) FILTER (WHERE r.created_at <= ?))::float8 AS prior, (COUNT(*) FILTER (WHERE r.created_at <= ?))::int AS pn
      FROM ya_scores s JOIN ya_reviews r ON r.id=s.review_id AND r.status='live' WHERE s.category='otomobil' GROUP BY s.topic`).bind(cut, cut, cut, cut),
  ]);
  const rows = (models.results as unknown as TrendModel[]).map((r) => ({ ...r, delta: delta(r.recent, r.rn, r.prior, r.pn), series: [] as (number | null)[] }));
  // Gündemdekiler: son 30 günde en çok puan alanlar.
  const hot = [...rows].sort((a, b) => b.rn - a.rn || b.n - a.n).slice(0, 6);
  if (hot.length) {
    const cond = hot.map(() => "(category=? AND brand_slug=? AND model_slug=?)").join(" OR ");
    const series = (await db.prepare(`SELECT category || '/' || brand_slug || '/' || model_slug AS k, ${wk} AS wk, SUM(overall)::int AS s, COUNT(*)::int AS c FROM ya_reviews WHERE status='live' AND overall IS NOT NULL AND (${cond}) GROUP BY 1, 2`)
      .bind(...hot.flatMap((h) => [h.category, h.brand_slug, h.model_slug])).all<{ k: string; wk: number; s: number; c: number }>()).results;
    for (const h of hot) h.series = cumulative(series.filter((x) => x.k === `${h.category}/${h.brand_slug}/${h.model_slug}`));
  }
  const movers = rows.filter((r) => r.delta != null && Math.abs(r.delta) >= 0.05);
  const a = (siteAgg.results[0] ?? {}) as Record<string, number | null>;
  return {
    hot,
    up: movers.filter((r) => r.delta! > 0).sort((x, y) => y.delta! - x.delta!).slice(0, 5),
    down: movers.filter((r) => r.delta! < 0).sort((x, y) => x.delta! - y.delta!).slice(0, 5),
    index: {
      avg: a.avg ?? null, n: Number(a.n ?? 0), rn: Number(a.rn ?? 0),
      delta: delta(a.recent ?? null, Number(a.rn ?? 0), a.prior ?? null, Number(a.pn ?? 0)),
      series: cumulative(site.results as { wk: number; s: number; c: number }[]),
    },
    topics: (topics.results as Record<string, number | null>[]).map((r) => ({
      topic: String(r.topic), avg: Number(r.avg), n: Number(r.n), delta: delta(r.recent, Number(r.rn), r.prior, Number(r.pn)),
    })) as TopicTrend[],
  };
}
export type RatingTrend = Awaited<ReturnType<typeof ratingTrend>>;

/** Belirli modellerin genel puanı: "kategori/marka/model" → { avg, n }. */
export async function ratingsFor(db: Db, keys: [string, string, string][]) {
  const out: Record<string, Rating> = {};
  if (!keys.length) return out;
  const cond = keys.map(() => "(category=? AND brand_slug=? AND model_slug=?)").join(" OR ");
  const rows = (await db.prepare(`SELECT category || '/' || brand_slug || '/' || model_slug AS k, AVG(overall)::float8 AS avg, COUNT(overall)::int AS n FROM ya_reviews WHERE status='live' AND overall IS NOT NULL AND (${cond}) GROUP BY 1`)
    .bind(...keys.flat()).all<{ k: string; avg: number; n: number }>()).results;
  for (const r of rows) out[r.k] = { avg: r.avg, n: r.n };
  return out;
}

export type MyRating = { kind: "full" | "quick"; overall: number; id: number };

/** Bu cihazın modellere verdiği puanlar: "kategori/marka/model" → puan. */
export async function myRatings(db: Db, voter: string, keys: [string, string, string][]) {
  const out: Record<string, MyRating> = {};
  if (!keys.length) return out;
  const cond = keys.map(() => "(category=? AND brand_slug=? AND model_slug=?)").join(" OR ");
  const rows = (await db.prepare(`SELECT id, kind, overall, category || '/' || brand_slug || '/' || model_slug AS k FROM ya_reviews WHERE voter=? AND status='live' AND overall IS NOT NULL AND (${cond})`)
    .bind(voter, ...keys.flat()).all<{ id: number; kind: "full" | "quick"; overall: number; k: string }>()).results;
  for (const r of rows) if (!out[r.k] || r.kind === "full") out[r.k] = { kind: r.kind, overall: r.overall, id: r.id };
  return out;
}

/** Bir modelin güncel genel ortalaması. */
export async function modelOverall(db: Db, cat: string, b: string, m: string) {
  const r = await db.prepare("SELECT AVG(overall)::float8 AS avg, COUNT(overall)::int AS n FROM ya_reviews WHERE status='live' AND category=? AND brand_slug=? AND model_slug=?").bind(cat, b, m).first<{ avg: number | null; n: number }>();
  return { avg: r?.avg ?? null, n: Number(r?.n ?? 0) } as Rating;
}
