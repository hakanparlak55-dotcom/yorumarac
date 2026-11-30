import type { Issue, ModelStats, Review, TopicScore } from "../db.js";
import { anyTopicLabel, starWords, topicsFor } from "../data/topics.js";
import type { EditorRating } from "../data/editor.js";
import { modelKey } from "../db.js";
import { categoryBySlug } from "../data/categories.js";
import { fmt1, fmtKm, when } from "./layout.js";

export const modelHref = (cat: string, b: string, m: string) => `/${cat}/${b}/${m}`;

/** Yıldız gösterimi; kesirli değerleri (4,3 gibi) kısmen doldurur. */
export function Stars(props: { value: number | null; size?: "s" | "m" | "l"; label?: string }) {
  const v = props.value ?? 0;
  const text = props.value == null ? "Puan yok" : `5 üzerinden ${fmt1(v)}`;
  return <span class={`stars stars-${props.size ?? "m"}`} style={`--v:${Math.max(0, Math.min(5, v)).toFixed(2)}`} role="img" aria-label={props.label ? `${props.label}: ${text}` : text} />;
}

/** Yıldız + sayı + kaç puan: kısa özet. */
export function RatingLine(props: { avg: number | null; n: number; size?: "s" | "m" }) {
  if (!props.n || props.avg == null) return null;
  return (
    <span class="rating-line">
      <Stars value={props.avg} size={props.size ?? "s"} />
      <b>{fmt1(props.avg)}</b>
      <small>({props.n})</small>
    </span>
  );
}

/** Hızlı puan: tek dokunuşla 1-5 yıldız. Ayrıntılı puan verilmişse sadece gösterir. */
export function QuickStars(props: { target: string; mine?: { kind: string; overall: number }; label?: string; reload?: boolean; detailHref?: string }) {
  const m = props.mine;
  if (m?.kind === "full") {
    return <p class="qs-done"><Stars value={m.overall} size="s" /> <span>Bu araca {m.overall} yıldız verdin</span></p>;
  }
  return (
    <div class="qs-box" data-quick={props.target} data-reload={props.reload ? "1" : undefined}>
      <span class="qs-label">{props.label ?? "Hızlı puan ver"}</span>
      <span class="qs" role="group" aria-label="Hızlı puan, 1 ile 5 yıldız">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" class={m && n <= m.overall ? "on" : ""} data-quick-value={String(n)} aria-label={`${n} yıldız ver, ${starWords[n]}`} aria-pressed={m?.overall === n ? "true" : "false"} title={starWords[n]} />
        ))}
      </span>
      <span class="qs-note" aria-live="polite">{m ? `Puanın: ${m.overall}` : ""}</span>
      {props.detailHref ? <a class="qs-detail" href={props.detailHref}>Ayrıntılı puan ver</a> : null}
    </div>
  );
}

/** Formdaki yıldız seçici. optional ise "Bilmiyorum" seçeneği de olur ve varsayılan odur. */
export function StarInput(props: { name: string; label: string; hint?: string; value?: string; optional?: boolean; big?: boolean }) {
  const checked = props.value ?? (props.optional ? "" : undefined);
  return (
    <fieldset class={`star-field${props.big ? " big" : ""}`}>
      <legend>
        <span class="sf-label">{props.label}</span>
        {props.hint ? <span class="sf-hint">{props.hint}</span> : null}
      </legend>
      <div class="star-pick">
        {[1, 2, 3, 4, 5].map((n) => (
          <label title={starWords[n]}>
            <input type="radio" name={props.name} value={String(n)} required={!props.optional} checked={checked === String(n)} />
            <span class="star-ico" aria-hidden="true" />
            <span class="sr">{n} yıldız, {starWords[n]}</span>
          </label>
        ))}
        {props.optional ? (
          <label class="star-skip">
            <input type="radio" name={props.name} value="" checked={!checked} />
            <span>Bilmiyorum</span>
          </label>
        ) : null}
        <output class="star-word" aria-hidden="true" />
      </div>
    </fieldset>
  );
}

export function ReviewCard(props: { r: Review; showVehicle?: boolean; voted?: boolean }) {
  const r = props.r;
  const cat = categoryBySlug(r.category);
  const topics = topicsFor(r.category).filter((t) => r.scores?.[t.key]);
  return (
    <article class={`review${r.body ? "" : " review-short"}`} id={`yorum-${r.id}`}>
      {props.showVehicle ? (
        <a class="review-vehicle" href={modelHref(r.category, r.brand_slug, r.model_slug)}>
          <b>{r.brand} {r.model}</b>
          <span>{cat?.short}</span>
        </a>
      ) : null}
      <div class="review-top">
        {r.overall ? <span class="review-overall"><Stars value={r.overall} size="m" label="Genel puan" /><b>{r.overall}</b></span> : null}
        {r.buy_again != null ? (
          <span class={`again-badge ${r.buy_again ? "yes" : "no"}`}>{r.buy_again ? "Tekrar alırım" : "Tekrar almam"}</span>
        ) : null}
      </div>
      {r.title ? <h3 class="review-title">{r.title}</h3> : null}
      <p class="review-meta">
        <span>{r.nickname}</span>
        {r.city ? <span>{r.city}</span> : null}
        {r.year ? <span>{r.year} model</span> : null}
        {r.km ? <span>{fmtKm(r.km)}</span> : null}
        <time datetime={new Date(r.created_at * 1000).toISOString()}>{when(r.created_at)}</time>
      </p>
      {r.body ? <div class="review-body">{r.body.split(/\n+/).map((p) => <p>{p}</p>)}</div> : null}
      {r.pros || r.cons ? (
        <div class="pc">
          {r.pros ? <div class="pc-pro"><h4>Artılar</h4><p>{r.pros}</p></div> : null}
          {r.cons ? <div class="pc-con"><h4>Eksiler</h4><p>{r.cons}</p></div> : null}
        </div>
      ) : null}
      {topics.length ? (
        <dl class="review-scores">
          {topics.map((t) => (
            <div class={`rs-${r.scores![t.key]}`}><dt>{t.label}</dt><dd><Stars value={r.scores![t.key]} size="s" label={t.label} /></dd></div>
          ))}
        </dl>
      ) : null}
      <div class="review-foot">
        {r.body ? (
          <button class={`vote-btn${props.voted ? " is-on" : ""}`} type="button" data-vote="helpful" data-target={String(r.id)} aria-pressed={props.voted ? "true" : "false"}>
            Faydalı <span class="vote-n">{r.helpful}</span>
          </button>
        ) : null}
        <button class="link-btn" type="button" data-report="review" data-target={String(r.id)}>Bildir</button>
      </div>
    </article>
  );
}

export function IssueRow(props: { i: Issue; voted?: boolean; showVehicle?: boolean }) {
  const i = props.i;
  return (
    <li class="issue" id={`sorun-${i.id}`}>
      <div class="issue-main">
        {props.showVehicle ? <a class="issue-vehicle" href={modelHref(i.category, i.brand_slug, i.model_slug) + "#sorunlar"}>{i.brand} {i.model}</a> : null}
        <h3 class="issue-title">{i.title}</h3>
        {i.body ? <p class="issue-body">{i.body}</p> : null}
        <p class="issue-meta">{i.nickname}{i.km ? ` · ${fmtKm(i.km)}'de` : ""} · {when(i.created_at)}</p>
      </div>
      <button class={`metoo${props.voted ? " is-on" : ""}`} type="button" data-vote="metoo" data-target={String(i.id)} aria-pressed={props.voted ? "true" : "false"}>
        <span class="vote-n">{i.me_too}</span>
        <span class="metoo-l">Ben de yaşadım</span>
      </button>
    </li>
  );
}

export type PollData = Pick<ModelStats, "againYes" | "againNo" | "ownerYes" | "ownerNo" | "ownersBuyYes" | "ownersBuyTotal">;

/** Model sayfasındaki iki soruluk anket. Oy verilince sunucu bu bileşeni yeniden üretip gönderir. */
export function PollWidget(props: { cat: string; b: string; m: string; name: string; poll: PollData; mineOwner?: number; mineAgain?: number }) {
  const p = props.poll;
  const target = modelKey(props.cat, props.b, props.m);
  const owners = p.ownerYes + p.ownerNo;
  const total = p.againYes + p.againNo;
  const pct = total ? Math.round((p.againYes / total) * 100) : 0;
  const ownersPct = p.ownersBuyTotal ? Math.round((p.ownersBuyYes / p.ownersBuyTotal) * 100) : 0;
  const choice = (kind: string, value: 1 | 0, label: string, mine?: number) => (
    <button type="button" class={`${value ? "poll-yes" : "poll-no"}${mine === value ? " is-on" : ""}`} data-vote={kind} data-target={target} data-value={String(value)} aria-pressed={mine === value ? "true" : "false"}>{label}</button>
  );
  return (
    <section class="poll" data-poll={target} aria-label={`${props.name} anketi`}>
      <div class="poll-q">
        <h2>{props.name} sende var mı?</h2>
        <div class="poll-btns">
          {choice("owner", 1, "Evet", props.mineOwner)}
          {choice("owner", 0, "Hayır", props.mineOwner)}
        </div>
        {owners ? <p class="poll-note">{p.ownerYes} kişide var, {p.ownerNo} kişide yok</p> : null}
      </div>
      <div class="poll-q">
        <h2>Bu aracı alır mıydın?</h2>
        <div class="poll-btns">
          {choice("again", 1, "Evet, alırım", props.mineAgain)}
          {choice("again", 0, "Hayır, almam", props.mineAgain)}
        </div>
        <div class="poll-result" aria-live="polite">
          <div class="poll-bar"><i style={`width:${pct}%`} /></div>
          <p class="poll-text">
            {total
              ? <><b class="poll-pct">%{pct}</b> alırım diyor <span class="poll-total">({total} oy)</span></>
              : <>Henüz oy yok. İlk oyu sen ver.</>}
          </p>
          {p.ownersBuyTotal ? <p class="poll-note">Aracı olanlarda: <b>%{ownersPct}</b> tekrar alırım diyor ({p.ownersBuyTotal} oy)</p> : null}
        </div>
      </div>
    </section>
  );
}

/** Model (ya da marka) karnesi: genel puan, yıldız dağılımı ve konu konu yıldızlar. */
export function Scorecard(props: {
  title: string; category: string; overall: number | null; n: number; dist?: number[]; topics: TopicScore[];
  usageLabel?: string | null; usageUnit?: string | null; usage?: number | null; usageCount?: number; rateHref?: string; rankHref?: string;
}) {
  const byKey = Object.fromEntries(props.topics.map((t) => [t.topic, t]));
  const rows = topicsFor(props.category).map((t) => ({ t, s: byKey[t.key] as TopicScore | undefined }));
  const rated = rows.filter((r) => r.s && r.s.n);
  const best = rated.length > 1 ? rated.reduce((a, b) => (b.s!.avg > a.s!.avg ? b : a)) : null;
  const worst = rated.length > 1 ? rated.reduce((a, b) => (b.s!.avg < a.s!.avg ? b : a)) : null;
  const maxDist = Math.max(1, ...(props.dist ?? []));
  return (
    <section class="scorecard" aria-labelledby="karne-h">
      <h2 id="karne-h">{props.title}</h2>
      {props.n && props.overall != null ? (
        <>
          <div class="sc-head">
            <div class="sc-big">
              <b>{fmt1(props.overall)}</b>
              <Stars value={props.overall} size="l" label="Genel puan" />
              <small>{props.n} kişi puan verdi</small>
            </div>
            {props.dist ? (
              <ol class="sc-dist" aria-label="Yıldız dağılımı">
                {[5, 4, 3, 2, 1].map((k) => (
                  <li><span>{k}</span><span class="sc-dist-bar"><i style={`width:${(props.dist![k - 1] / maxDist) * 100}%`} /></span><small>{props.dist![k - 1]}</small></li>
                ))}
              </ol>
            ) : null}
          </div>
          {best && worst && best !== worst && best.s!.avg !== worst.s!.avg ? (
            <p class="sc-sum">
              <span class="sc-good">En beğenilen: <b>{best.t.label}</b> {fmt1(best.s!.avg)}</span>
              <span class="sc-bad">En çok şikâyet: <b>{worst.t.label}</b> {fmt1(worst.s!.avg)}</span>
            </p>
          ) : null}
          <ul class="topic-scores">
            {rows.map(({ t, s }) => (
              <li class={s?.n ? `tier-${Math.round(s.avg)}` : "is-empty"}>
                <span class="ts-label">{t.label}</span>
                <Stars value={s?.n ? s.avg : 0} size="s" label={t.label} />
                <b class="ts-val">{s?.n ? fmt1(s.avg) : "–"}</b>
                <small class="ts-n">{s?.n ? `${s.n} puan` : "puan yok"}</small>
              </li>
            ))}
          </ul>
          {props.usageLabel && props.usageCount ? (
            <p class="usage"><span>{props.usageLabel}</span><b>{fmt1(props.usage ?? null)} {props.usageUnit}</b><small>{props.usageCount} sahibin beyanı</small></p>
          ) : null}
          {props.rankHref ? <p class="sc-more"><a href={props.rankHref}>Bu kategorideki puan sıralaması</a></p> : null}
        </>
      ) : (
        <div class="sc-empty">
          <Stars value={0} size="l" />
          <p>Henüz puan yok. İlk yıldızları sen ver: motor, şanzıman, kaporta… her konuya ayrı ayrı.</p>
          {props.rateHref ? <a class="btn btn-yellow" href={props.rateHref}>Puan ver</a> : null}
        </div>
      )}
    </section>
  );
}

const trDate = (d: string) => {
  const [y, m, g] = d.split("-").map(Number);
  return `${g} ${["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"][m - 1]} ${y}`;
};

/** Editör puanı: yapay zekânın kaynaklardan derlediği değerlendirme. Sahiplerin puanından ayrı gösterilir. */
export function EditorCard(props: { e: EditorRating; category: string; name: string }) {
  const e = props.e;
  const keys = [...topicsFor(props.category).map((t) => t.key).filter((k) => e.scores[k] != null), ...Object.keys(e.scores).filter((k) => !topicsFor(props.category).some((t) => t.key === k))];
  return (
    <section class="editor-card" id="editor" aria-labelledby="editor-h">
      <div class="ed-head">
        <div>
          <h2 id="editor-h">Editör puanı</h2>
          <p class="ed-badge">Yapay zekâ ile hazırlandı · sahiplerin puanına karışmaz</p>
        </div>
        <div class="ed-big"><b>{fmt1(e.overall)}</b><Stars value={e.overall} size="m" label="Editör puanı" /></div>
      </div>
      <p class="ed-basis">{e.basis}</p>
      <p class="ed-summary">{e.summary}</p>
      <div class="ed-grid">
        <ul class="topic-scores ed-topics">
          {keys.map((k) => (
            <li class={`tier-${Math.round(e.scores[k])}`}>
              <span class="ts-label">{anyTopicLabel(props.category, k)}</span>
              <Stars value={e.scores[k]} size="s" label={anyTopicLabel(props.category, k)} />
              <b class="ts-val">{e.scores[k]}</b>
            </li>
          ))}
        </ul>
        <div class="pc ed-pc">
          <div class="pc-pro"><h4>Artılar</h4><ul>{e.plus.map((x) => <li>{x}</li>)}</ul></div>
          <div class="pc-con"><h4>Eksiler</h4><ul>{e.minus.map((x) => <li>{x}</li>)}</ul></div>
        </div>
      </div>
      <details class="ed-sources">
        <summary>Nasıl hazırlandı? Kaynaklar ({e.sources.length})</summary>
        <p>{props.name} için internetteki test yazıları, kronik sorun derlemeleri ve kullanıcı şikâyetleri tarandı; puanlar bu kaynaklara dayanarak verildi. Kaynaklarda dayanağı bulunmayan konular puanlanmadı. Hazırlanma tarihi: {trDate(e.date)}.</p>
        <ul>{e.sources.map((s) => <li><a href={s.url} rel="nofollow noopener" target="_blank">{s.title}</a></li>)}</ul>
      </details>
    </section>
  );
}
