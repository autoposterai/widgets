// Pure string renderer shared by embed.js (Shadow DOM) and the iframe page (server-side).
// No DOM access here so it runs in Node, a Lambda or the browser.
import { ICONS } from "./icons.js";

export const CDN = "https://cdn.autoposter.ai";
export const API = "https://api.autoposter.ai";
export const ASSETS = CDN + "/widgets/v1/";

// [badge, chat button title, previous, next, followers, Follow, Show more, View on {p}, Close,
//  {n} reviews, Review us on Google, Response from the owner, Recommend us on Facebook, Rate us on the App Store,
//  Rate us on Google Play, Recommends, Doesn't recommend, {n}% recommend]
// for the 10 app languages (packages/core/src/i18n).
export const STRINGS = {
  en: ["Powered by Auto Poster AI", "Chat with us", "Previous", "Next", "followers", "Follow", "Show more", "View on {p}", "Close", "{n} reviews", "Review us on Google", "Response from the owner", "Recommend us on Facebook", "Rate us on the App Store", "Rate us on Google Play", "Recommends", "Doesn't recommend", "{n}% recommend"],
  de: ["Bereitgestellt von Auto Poster AI", "Schreib uns", "Zurück", "Weiter", "Follower", "Folgen", "Mehr anzeigen", "Auf {p} ansehen", "Schließen", "{n} Rezensionen", "Bewerte uns auf Google", "Antwort des Inhabers", "Empfiehl uns auf Facebook", "Bewerte uns im App Store", "Bewerte uns bei Google Play", "Empfiehlt", "Empfiehlt nicht", "{n} % empfehlen"],
  es: ["Con la tecnología de Auto Poster AI", "Escríbenos", "Anterior", "Siguiente", "seguidores", "Seguir", "Ver más", "Ver en {p}", "Cerrar", "{n} reseñas", "Escríbenos una reseña en Google", "Respuesta del propietario", "Recomiéndanos en Facebook", "Valóranos en el App Store", "Valóranos en Google Play", "Recomienda", "No recomienda", "{n} % recomienda"],
  ja: ["Auto Poster AIで作成", "チャットで問い合わせ", "前へ", "次へ", "フォロワー", "フォロー", "もっと見る", "{p}で見る", "閉じる", "{n}件のクチコミ", "Googleでクチコミを書く", "オーナーからの返信", "Facebookでおすすめする", "App Storeで評価する", "Google Playで評価する", "おすすめ", "おすすめしない", "{n}%がおすすめ"],
  pt: ["Desenvolvido por Auto Poster AI", "Fale conosco", "Anterior", "Próximo", "seguidores", "Seguir", "Ver mais", "Ver no {p}", "Fechar", "{n} avaliações", "Avalie-nos no Google", "Resposta do proprietário", "Recomende-nos no Facebook", "Avalie-nos na App Store", "Avalie-nos no Google Play", "Recomenda", "Não recomenda", "{n}% recomendam"],
  ru: ["Работает на Auto Poster AI", "Напишите нам", "Назад", "Далее", "подписчиков", "Подписаться", "Показать ещё", "Открыть в {p}", "Закрыть", "Отзывов: {n}", "Оставьте отзыв в Google", "Ответ владельца", "Порекомендуйте нас на Facebook", "Оцените нас в App Store", "Оцените нас в Google Play", "Рекомендует", "Не рекомендует", "Рекомендуют: {n}%"],
  zh: ["由 Auto Poster AI 提供支持", "联系我们", "上一个", "下一个", "粉丝", "关注", "显示更多", "在 {p} 上查看", "关闭", "{n} 条评价", "在 Google 上评价我们", "商家回复", "在 Facebook 上推荐我们", "在 App Store 上为我们评分", "在 Google Play 上为我们评分", "推荐", "不推荐", "{n}% 推荐"],
  ar: ["مدعوم من Auto Poster AI", "تواصل معنا", "السابق", "التالي", "متابع", "متابعة", "عرض المزيد", "عرض على {p}", "إغلاق", "{n} مراجعة", "قيّمنا على Google", "رد المالك", "أوصِ بنا على Facebook", "قيّمنا على App Store", "قيّمنا على Google Play", "يوصي", "لا يوصي", "{n}% يوصون"],
  fr: ["Propulsé par Auto Poster AI", "Écrivez-nous", "Précédent", "Suivant", "abonnés", "Suivre", "Voir plus", "Voir sur {p}", "Fermer", "{n} avis", "Laissez-nous un avis sur Google", "Réponse du propriétaire", "Recommandez-nous sur Facebook", "Notez-nous sur l'App Store", "Notez-nous sur Google Play", "Recommande", "Ne recommande pas", "{n} % recommandent"],
  ko: ["Auto Poster AI 제공", "채팅 문의", "이전", "다음", "팔로워", "팔로우", "더 보기", "{p}에서 보기", "닫기", "리뷰 {n}개", "Google에 리뷰 남기기", "소유자 답변", "Facebook에서 추천하기", "App Store에서 평가하기", "Google Play에서 평가하기", "추천함", "추천하지 않음", "{n}%가 추천"],
};

export const lang = (l) => {
  const k = String(l || "en").toLowerCase().slice(0, 2);
  return STRINGS[k] ? k : "en";
};
export const t = (l, i) => STRINGS[lang(l)][i];

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

// Only http(s) URLs reach href/src; anything else (javascript:, data:) becomes "".
export const safeUrl = (u) => {
  try {
    const x = new URL(String(u));
    return x.protocol === "https:" || x.protocol === "http:" ? x.href : "";
  } catch {
    return "";
  }
};

const KINDS = ["grid", "slider", "carousel", "masonry"];
const int = (v, d, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(+v) && v !== null && v !== "" ? Math.round(+v) : d));

export function normalize(d) {
  d = d || {};
  const l = d.layout || {};
  return {
    ...d,
    id: String(d.id || ""),
    preset: String(d.preset || "social-feed"),
    type: d.type === "chat" ? "chat" : d.type === "reviews" || l.kind === "reviews" ? "reviews" : "feed",
    theme: ["light", "dark"].includes(d.theme) ? d.theme : "auto",
    language: lang(d.language),
    layout: {
      kind: KINDS.includes(l.kind) ? l.kind : "grid",
      columns: int(l.columns, 4, 1, 8),
      rows: int(l.rows, 2, 1, 10),
      gap: int(l.gap, 8, 0, 48),
    },
    posts: Array.isArray(d.posts) ? d.posts : [],
    accounts: Array.isArray(d.accounts) ? d.accounts : [],
    reviews: Array.isArray(d.reviews) ? d.reviews : [],
    summaries: Array.isArray(d.summaries) ? d.summaries : [],
    badge: d.badge === true,
    options: {
      header: d.options?.header !== false,
      counts: d.options?.counts !== false,
      popup: d.options?.popup !== false,
      loadMore: d.options?.loadMore !== false,
      reviewCta: typeof d.options?.reviewCta === "string" ? d.options.reviewCta : "",
      style: STYLES.includes(d.options?.style) ? d.options.style : "clean",
      accent: /^#[0-9a-f]{6}$/i.test(String(d.options?.accent || "")) ? String(d.options.accent) : "",
    },
  };
}

export const STYLES = ["clean", "polaroid", "editorial", "pop"];

/** Text color for buttons on the accent: dark on light accents, white otherwise. */
export function accentText(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((c) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45 ? "#111" : "#fff";
}

// Posts shown before "Show more" (grid/masonry); scrolling layouts show everything.
export const pageSize = (d) => d.layout.columns * d.layout.rows;

const date = (iso, l) => {
  try {
    return new Date(iso).toLocaleDateString(l, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return "";
  }
};

export function fmt(n, l) {
  try {
    return new Intl.NumberFormat(l, { notation: "compact", maximumFractionDigits: 1 }).format(n);
  } catch {
    return String(n);
  }
}

const NAMES = {
  instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", facebook: "Facebook", threads: "Threads",
  twitter: "X", x: "X", linkedin: "LinkedIn", pinterest: "Pinterest", bluesky: "Bluesky", mastodon: "Mastodon",
  google_business: "Google", app_store: "App Store", google_play: "Google Play",
};
export const platformName = (p) => NAMES[p] || String(p || "");

// Badge spec: server decides via `badge`; link comes from `badgeUrl`, with a safe default.
export function badgeHref(d) {
  return (
    safeUrl(d.badgeUrl) ||
    `https://autoposter.ai/widgets/${encodeURIComponent(d.preset || "social-feed")}?utm_source=widget&utm_medium=badge&utm_campaign=${encodeURIComponent(d.preset || "social-feed")}&ref=${encodeURIComponent(d.id || "")}`
  );
}

export function badgeHtml(d, assets = ASSETS) {
  if (d.badge !== true) return "";
  return `<div class="ft"><a class="badge" href="${esc(badgeHref(d))}" target="_blank" rel="nofollow noopener"><img src="${esc(assets)}logo.png" width="14" height="14" alt="">${esc(t(d.language, 0))}</a></div>`;
}

export const icon = (p) => ICONS[p === "x" ? "twitter" : p] || "";
const PLAY = '<svg viewBox="0 0 24 24"><path fill="#fff" d="M8 5v14l11-7z"/></svg>';
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
const HEART = svg("M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.1 0 3.6 1.2 5.2 3 1.6-1.8 3.1-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z");
const BUBBLE_S = svg("M12 3C6.5 3 2 6.6 2 11.1c0 2.4 1.3 4.6 3.4 6.1L4.6 21l4.1-2c1 .3 2.1.4 3.3.4 5.5 0 10-3.6 10-8.2S17.5 3 12 3z");
const EYE = svg("M12 5C6.5 5 2.4 8.6 1 12c1.4 3.4 5.5 7 11 7s9.6-3.6 11-7c-1.4-3.4-5.5-7-11-7zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9zm0-2.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z");
const CLOSE = svg("M18.3 5.7 16.9 4.3 12 9.2 7.1 4.3 5.7 5.7 10.6 10.6 5.7 15.5l1.4 1.4 4.9-4.9 4.9 4.9 1.4-1.4-4.9-4.9z");

/** Likes, comments and (videos) views; nothing for missing or zero counts. */
export function countsHtml(p, l) {
  const items = [
    [p.likes, HEART],
    [p.comments, BUBBLE_S],
    [p.type === "video" ? p.views : 0, EYE],
  ].filter(([n]) => typeof n === "number" && n > 0);
  return items.length ? `<span class="cnt">${items.map(([n, i]) => `<span>${i}${esc(fmt(n, l))}</span>`).join("")}</span>` : "";
}

/** Profile header: first account large (avatar, name, @handle, followers, Follow), the others as icon links. */
export function headerHtml(d) {
  if (!d.options.header || !d.accounts.length) return "";
  const [a, ...rest] = d.accounts;
  const avatar = safeUrl(a.avatar);
  const url = safeUrl(a.url);
  const handle = a.username && a.username !== a.name ? `@${String(a.username).replace(/^@/, "")}` : "";
  const followers = typeof a.followers === "number" && a.followers > 0 ? `${fmt(a.followers, d.language)} ${t(d.language, 4)}` : "";
  const others = rest
    .map((o) => (safeUrl(o.url) ? `<a class="hi" href="${esc(safeUrl(o.url))}" target="_blank" rel="noopener" title="${esc(o.name)}">${icon(o.platform)}</a>` : ""))
    .join("");
  return `<div class="hd">${avatar ? `<img class="av" src="${esc(avatar)}" alt="" width="48" height="48">` : ""}<div class="hn"><b><bdi>${esc(a.name)}</bdi></b><span>${esc([handle, followers].filter(Boolean).join(" · "))}</span></div>${others ? `<div class="hs">${others}</div>` : ""}${url ? `<a class="fl" href="${esc(url)}" target="_blank" rel="noopener">${esc(t(d.language, 5))}</a>` : ""}</div>`;
}

/** The post lightbox: media, author, full caption, counts, date and a link out. Opened by behave.js. */
export function popupHtml(raw, i) {
  const d = normalize(raw);
  const p = d.posts[i];
  if (!p) return "";
  const a = d.accounts.find((x) => x.id === p.accountId) || {};
  const url = safeUrl(p.url);
  const media = safeUrl(p.media);
  const n = d.posts.length;
  const nav = n > 1
    ? `<button class="nav prev" type="button" data-go="${(i - 1 + n) % n}" aria-label="${esc(t(d.language, 2))}">${ARROW}</button><button class="nav next" type="button" data-go="${(i + 1) % n}" aria-label="${esc(t(d.language, 3))}">${ARROW}</button>`
    : "";
  return `<div class="pop" role="dialog" aria-modal="true" aria-label="${esc(a.name || platformName(p.platform))}"><div class="box"><div class="pm">${media ? `<img src="${esc(media)}" alt="${esc(String(p.caption || "").slice(0, 120))}">` : ""}${p.type === "video" && url ? `<a class="pv" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${esc(t(d.language, 7).replace("{p}", platformName(p.platform)))}">${PLAY}</a>` : ""}</div><div class="pb"><div class="pa">${safeUrl(a.avatar) ? `<img class="av" src="${esc(safeUrl(a.avatar))}" alt="" width="32" height="32">` : ""}<b><bdi>${esc(a.name || "")}</bdi></b><span class="pi">${icon(p.platform)}</span></div><div class="pc" dir="auto">${esc(p.caption || "")}</div><div class="pf">${d.options.counts ? countsHtml(p, d.language) : ""}<time>${esc(date(p.postedAt, d.language))}</time></div>${url ? `<a class="out" href="${esc(url)}" target="_blank" rel="noopener">${esc(t(d.language, 7).replace("{p}", platformName(p.platform)))}</a>` : ""}</div><button class="x" type="button" aria-label="${esc(t(d.language, 8))}">${CLOSE}</button></div>${nav}</div>`;
}
const ARROW = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg>';

function postHtml(p, i, sizes, d, hidden) {
  const url = safeUrl(p.url);
  const media = safeUrl(p.media);
  const cap = String(p.caption || "");
  const alt = cap.slice(0, 120);
  // Optional `srcset` ("url 320w, url 640w"); each candidate URL is checked like `media`.
  const srcset = String(p.srcset || "")
    .split(",")
    .map((c) => c.trim().split(/\s+/))
    .filter(([u, w]) => safeUrl(u) && /^\d+w$/.test(w || ""))
    .map(([u, w]) => `${safeUrl(u)} ${w}`)
    .join(", ");
  const img = media
    ? `<img src="${esc(media)}"${srcset ? ` srcset="${esc(srcset)}" sizes="${sizes}"` : ""} alt="${esc(alt)}" loading="lazy" decoding="async">`
    : `<span class="ph"></span>`;
  const tag = url ? "a" : "div";
  const link = url ? ` href="${esc(url)}" target="_blank" rel="noopener"` : "";
  const counts = d.options.counts ? countsHtml(p, d.language) : "";
  return `<${tag} class="post${hidden ? " more" : ""}"${link} data-i="${i}" data-p="${esc(p.platform)}">${img}${p.type === "video" ? `<span class="play">${PLAY}</span>` : ""}<span class="pi" title="${esc(platformName(p.platform))}">${icon(p.platform)}</span>${cap || counts ? `<span class="cap">${counts}${cap ? `<span class="ct">${esc(cap)}</span>` : ""}</span>` : ""}</${tag}>`;
}

/** Gold stars clipped to the rating (fractions too); the label carries the number for screen readers. */
export function starsHtml(rating) {
  const r = Math.min(5, Math.max(0, Number(rating) || 0));
  return `<span class="st" role="img" aria-label="${r}/5"><i style="width:${r * 20}%"></i></span>`;
}

// Call to action per review source (STRINGS index).
const CTA = { google_business: 10, facebook: 12, app_store: 13, google_play: 14 };
const THUMB = svg("M2 21h4V9H2v12zm20-11c0-1.1-.9-2-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6C6.2 7.9 6 8.4 6 9v10c0 1.1.9 2 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-2z");

// Languages whose "{n} reviews" string reads wrong for 1; the others work for every count.
const ONE_REVIEW = { en: "{n} review", de: "{n} Rezension", es: "{n} reseña", pt: "{n} avaliação" };
const reviewCount = (n, l) => esc(((n === 1 && ONE_REVIEW[l]) || t(l, 9)).replace("{n}", fmt(n, l)));

function oneDecimal(n, l) {
  try {
    return n.toLocaleString(l, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  } catch {
    return n.toFixed(1);
  }
}

/**
 * Reviews widget header: one row for all sources. Overall rating (weighted by review count, star sources only;
 * Facebook alone shows % recommend), total count, the sources' icons, and one call to action for the source
 * the owner picked (options.reviewCta), else the one with the most reviews; the other sources get small icon links.
 */
export function summaryHtml(d) {
  if (!d.options.header) return "";
  const l = d.language;
  const srcs = d.summaries.map((s) => ({ ...s, n: Number(s.count) > 0 ? Number(s.count) : 0, url: safeUrl(s.url) }));
  const total = srcs.reduce((a, s) => a + s.n, 0);
  const seen = new Set();
  const links = srcs
    .filter((s) => s.url && CTA[s.source])
    .sort((a, b) => (b.source === d.options.reviewCta) - (a.source === d.options.reviewCta) || b.n - a.n)
    .filter((s) => !seen.has(s.source) && seen.add(s.source));
  if (!total && !links.length) return "";

  // One source: its own row with the account name and its button (the multi-source summary would be overkill).
  const shown = srcs.filter((s) => s.n || s.url);
  if (shown.length === 1) {
    const s = shown[0];
    let stats = "";
    if (s.n && s.source === "facebook") stats = `<b class="rn">${esc(t(l, 17).replace("{n}", String(Math.round(Number(s.recommend) || 0))))}</b>`;
    else if (s.n && Number(s.rating) > 0) stats = `<b class="rn">${esc(oneDecimal(Number(s.rating), l))}</b>${starsHtml(s.rating)}`;
    if (s.n) stats += `<span class="rc">${reviewCount(s.n, l)}</span>`;
    const cta = s.url && CTA[s.source] ? `<a class="fl" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(t(l, CTA[s.source]))}</a>` : "";
    return `<div class="sm one"><span class="pi" title="${esc(platformName(s.source))}">${icon(s.source)}</span><div class="hn"><b>${esc(s.name || platformName(s.source))}</b><span class="rs">${stats}</span></div>${cta}</div>`;
  }

  const rated = srcs.filter((s) => s.n && s.source !== "facebook" && Number(s.rating) > 0);
  const fb = srcs.filter((s) => s.n && s.source === "facebook");
  let stats = "";
  if (rated.length) {
    const n = rated.reduce((a, s) => a + s.n, 0);
    const avg = rated.reduce((a, s) => a + Number(s.rating) * s.n, 0) / n;
    stats = `<b class="rn">${esc(oneDecimal(avg, l))}</b>${starsHtml(avg)}`;
  } else if (fb.length) {
    const n = fb.reduce((a, s) => a + s.n, 0);
    const pct = Math.round(fb.reduce((a, s) => a + (Number(s.recommend) || 0) * s.n, 0) / n);
    stats = `<b class="rn">${esc(t(l, 17).replace("{n}", String(pct)))}</b>`;
  }
  if (total) stats += `<span class="rc">${reviewCount(total, l)}</span>`;
  const used = [...new Set(srcs.filter((s) => s.n).map((s) => s.source))];
  const icons = used.map((p) => `<span class="pi" title="${esc(platformName(p))}">${icon(p)}</span>`).join("");
  const [main, ...rest] = links;
  const cta = (s, cls) =>
    `<a class="${cls}" href="${esc(s.url)}" target="_blank" rel="noopener"${cls === "fl" ? "" : ` title="${esc(t(l, CTA[s.source]))}" aria-label="${esc(t(l, CTA[s.source]))}"`}>${cls === "fl" ? esc(t(l, CTA[s.source])) : icon(s.source)}</a>`;
  return `<div class="sm"><div class="hn"><span class="rs">${stats}</span>${icons ? `<span class="srcs">${icons}</span>` : ""}</div><div class="ctas">${rest.map((s) => cta(s, "pi sl")).join("")}${main ? cta(main, "fl") : ""}</div></div>`;
}

function reviewHtml(r, _i, _sizes, d, hidden) {
  const l = d.language;
  const avatar = safeUrl(r.avatar);
  const reply = r.reply && r.reply.text ? `<div class="rr"><b>${esc(t(l, 11))}</b>${esc(r.reply.text)}</div>` : "";
  // Facebook has recommendations, not stars.
  const verdict =
    typeof r.recommends === "boolean"
      ? `<span class="rec${r.recommends ? "" : " no"}">${THUMB}${esc(t(l, r.recommends ? 15 : 16))}</span>`
      : starsHtml(r.rating);
  return `<div class="rv${hidden ? " more" : ""}" data-p="${esc(r.source)}"><div class="pa">${avatar ? `<img class="av" src="${esc(avatar)}" alt="" width="32" height="32" loading="lazy" referrerpolicy="no-referrer">` : `<span class="av">${esc(String(r.author || "?").charAt(0))}</span>`}<div class="hn"><b><bdi>${esc(r.author)}</bdi></b><span>${esc([date(r.createdAt, l), platformName(r.source)].filter(Boolean).join(" · "))}</span></div><span class="pi" title="${esc(platformName(r.source))}">${icon(r.source)}</span></div>${verdict}<div class="rt" dir="auto">${esc(r.text)}</div>${reply}</div>`;
}

// Click-to-chat channels: [name, brand colour, Simple Icons path (CC0)]. Links are built by the widget builder.
const CHAT = {
  whatsapp: ["WhatsApp", "#25D366", "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"],
  instagram: ["Instagram", "#E1306C", "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"],
  messenger: ["Messenger", "#0084FF", "M12 0C5.24 0 0 4.952 0 11.64c0 3.499 1.434 6.521 3.769 8.61a.96.96 0 0 1 .323.683l.065 2.135a.96.96 0 0 0 1.347.85l2.381-1.053a.96.96 0 0 1 .641-.046A13 13 0 0 0 12 23.28c6.76 0 12-4.952 12-11.64S18.76 0 12 0m6.806 7.44c.522-.03.971.567.63 1.094l-4.178 6.457a.707.707 0 0 1-.977.208l-3.87-2.504a.44.44 0 0 0-.49.007l-4.363 3.01c-.637.438-1.415-.317-.995-.966l4.179-6.457a.706.706 0 0 1 .977-.21l3.87 2.505c.15.097.344.094.491-.007l4.362-3.008a.7.7 0 0 1 .364-.13"],
  telegram: ["Telegram", "#26A5E4", "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"],
};
const glyph = (path) => `<svg viewBox="0 0 24 24"><path fill="currentColor" d="${path}"/></svg>`;
export const chatIcon = (p) => (CHAT[p] ? `<span style="color:${CHAT[p][1]}">${glyph(CHAT[p][2])}</span>` : "");
const BUBBLE = glyph("M12 3C6.5 3 2 6.9 2 11.7c0 2.6 1.3 4.9 3.4 6.5L4.6 22l4.2-2.2c1 .3 2.1.4 3.2.4 5.5 0 10-3.9 10-8.6S17.5 3 12 3z");

function chatHtml(d, assets) {
  const chat = d.chat || {};
  const channels = (Array.isArray(chat.channels) ? chat.channels : [])
    .map((c) => ({ ...c, url: safeUrl(c.url), info: CHAT[c.platform] }))
    .filter((c) => c.url && c.info);
  const title = esc(chat.title || t(d.language, 1));
  const side = chat.position === "left" ? "left" : "right";
  // One channel and no badge to show: the bubble is that channel's link, in its brand colour.
  if (channels.length === 1 && !d.badge) {
    const [c] = channels;
    return `<div class="chat ${side}"><a class="fab one" href="${esc(c.url)}" target="_blank" rel="noopener" data-p="${esc(c.platform)}" aria-label="${title}" style="background:${c.info[1]};color:#fff">${glyph(c.info[2])}</a></div>`;
  }
  const items = channels
    .map((c) => `<a class="ch" href="${esc(c.url)}" target="_blank" rel="noopener" data-p="${esc(c.platform)}"><span class="dot" style="background:${c.info[1]}">${glyph(c.info[2])}</span>${esc(c.info[0])}</a>`)
    .join("");
  return `<div class="chat ${side}"><div class="menu" hidden><div class="mh">${title}</div>${items}${badgeHtml(d, assets)}</div><button class="fab" type="button" aria-expanded="false" aria-label="${title}">${BUBBLE}</button></div>`;
}

// Returns the widget markup (no <style>); pair it with CSS below.
export function renderHtml(raw, { assets = ASSETS } = {}) {
  const d = normalize(raw);
  const { kind, columns, rows, gap } = d.layout;
  const dir = d.language === "ar" ? ' dir="rtl"' : "";
  const head = `<div class="apai t-${d.theme} l-${d.type === "chat" ? "chat" : kind} s-${d.options.style}" data-id="${esc(d.id)}" lang="${d.language}"${dir}`;
  const ac = d.options.accent ? `--ac:${d.options.accent};--acf:${accentText(d.options.accent)};` : "";
  if (d.type === "chat") return `${head}${ac ? ` style="${ac}"` : ""}>${chatHtml(d, assets)}</div>`;
  // Review cards hold text: at most 2 per row on tablets and 1 on phones (photos stay 3 and 2).
  const text = d.type === "reviews";
  const cm = Math.min(columns, text ? 2 : 3);
  const cs = Math.min(columns, text ? 1 : 2);
  const style = ` style="${ac}--cols:${columns};--cm:${cm};--cs:${cs};--gap:${gap}px"`;
  const scroll = kind === "slider" || kind === "carousel";
  const shown = pageSize(d);
  const reviews = d.type === "reviews";
  const list = reviews ? d.reviews : d.posts;
  const posts = scroll ? list.slice(0, 50) : list.slice(0, d.options.loadMore ? 50 : columns * rows);
  const more = !scroll && posts.length > shown ? `<div class="mo"><button class="mb" type="button">${esc(t(d.language, 6))}</button></div>` : "";
  const sizes = kind === "carousel" ? "100vw" : `(max-width:480px) 50vw, ${Math.ceil(100 / columns)}vw`;
  const nav = scroll
    ? `<button class="nav prev" type="button" aria-label="${esc(t(d.language, 2))}">${ARROW}</button><button class="nav next" type="button" aria-label="${esc(t(d.language, 3))}">${ARROW}</button>`
    : "";
  const cards = posts.map((p, i) => (reviews ? reviewHtml : postHtml)(p, i, sizes, d, !scroll && i >= shown)).join("");
  return `<div class="cq">${head}${style}>${reviews ? summaryHtml(d) : headerHtml(d)}<div class="tw"><div class="track">${cards}</div>${nav}</div>${more}${badgeHtml(d, assets)}</div></div>`;
}

const DARK = "--fg:#f4f4f5;--mut:#a1a1aa;--card:#27272a;--bg:#18181b;--line:#3f3f46";
export const CSS = `
.cq{container-type:inline-size;width:100%}
.apai{--fg:#18181b;--mut:#71717a;--card:#f4f4f5;--bg:#fff;--line:#e4e4e7;--ac:#4f46e5;--acf:#fff;--c:var(--cols);position:relative;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--fg);box-sizing:border-box}
.apai *{box-sizing:border-box}
.t-dark{${DARK}}
@media (prefers-color-scheme:dark){.t-auto{${DARK}}}
@container (max-width:720px){.apai{--c:var(--cm)}}
@container (max-width:420px){.apai{--c:var(--cs)}}
.track{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:var(--gap)}
.post{position:relative;display:block;overflow:hidden;border-radius:12px;background:var(--card);color:inherit;text-decoration:none;aspect-ratio:1}
.post img,.ph{display:block;width:100%;height:100%;object-fit:cover;transition:transform .3s}
.post:hover img{transform:scale(1.04)}
.post:focus-visible,.rv:focus-visible,.fl:focus-visible,.mb:focus-visible,.out:focus-visible,.nav:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.pi{position:absolute;top:8px;right:8px;width:22px;height:22px;border-radius:50%;background:#fff;padding:3px;color:#000;box-shadow:0 1px 3px #0003;display:flex}
.pi svg{width:100%;height:100%}
.play{position:absolute;top:8px;left:8px;width:24px;height:24px;filter:drop-shadow(0 1px 2px #0008)}
.cap{position:absolute;inset:auto 0 0;padding:24px 10px 8px;color:#fff;font-size:12px;background:linear-gradient(transparent,#000b);opacity:0;transition:opacity .2s}
.ct{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.cnt{display:flex;flex-wrap:wrap;gap:2px 12px;font-weight:600;margin-bottom:4px}
.cnt span{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.cnt svg{width:14px;height:14px}
.track>.more{display:none}
.tw{position:relative}
.hd{display:flex;align-items:center;gap:12px;margin-bottom:12px;flex-wrap:wrap}
.av{width:48px;height:48px;border-radius:50%;object-fit:cover;flex:none;background:var(--card)}
.hd>.av{width:52px;height:52px;box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--ac)}
.hn{display:flex;flex-direction:column;min-width:0;flex:1 1 160px}
.hn b{font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hn span{color:var(--mut);font-size:13px}
.hs{display:flex;gap:6px}
.hi{display:flex;width:26px;height:26px;padding:4px;border-radius:50%;background:var(--card)}
.hi svg{width:100%;height:100%}
.fl,.mb,.out{display:inline-flex;align-items:center;justify-content:center;padding:8px 16px;border-radius:999px;border:0;background:var(--ac);color:var(--acf);font:600 13px/1 inherit;text-decoration:none;cursor:pointer}
.fl:hover,.out:hover{filter:brightness(.92)}
.mo{display:flex;justify-content:center;padding-top:12px}
.mb{background:var(--card);color:var(--fg)}
.mb:hover{background:var(--line)}
.pop{position:fixed;inset:0;z-index:2147483000;background:#000c;display:flex;align-items:center;justify-content:center;padding:24px}
.box{position:relative;display:flex;width:min(960px,100%);max-height:90vh;background:var(--bg);color:var(--fg);border-radius:12px;overflow:hidden}
.pm{position:relative;flex:1.4;background:#000;display:flex;align-items:center;justify-content:center;min-height:240px}
.pm img{display:block;max-width:100%;max-height:90vh;object-fit:contain}
.pv{position:absolute;width:64px;height:64px;border-radius:50%;background:#0008;padding:16px}
.pv svg{width:100%;height:100%}
.pb{flex:1;display:flex;flex-direction:column;gap:12px;padding:16px;min-width:0;max-width:360px}
.pa{display:flex;align-items:center;gap:8px;padding-inline-end:28px}
.pa .av{width:32px;height:32px}
.pa .pi{position:static;margin-inline-start:auto}
.pc{flex:1;overflow:auto;white-space:pre-line;font-size:14px;min-height:40px}
.pf{display:flex;align-items:center;justify-content:space-between;gap:8px;color:var(--mut);font-size:13px}
.pf .cnt{margin:0;color:var(--fg)}
.out{align-self:flex-start}
.x{position:absolute;top:10px;inset-inline-end:10px;width:32px;height:32px;padding:6px;border:0;border-radius:50%;background:var(--card);color:var(--fg);cursor:pointer}
.x svg{width:100%;height:100%;display:block}
.pop .nav{position:fixed;margin-top:-18px}
@media (max-width:640px){.pop{padding:0}.box{flex-direction:column;max-height:100vh;height:100%;border-radius:0}.pm{flex:none;max-height:55vh}.pm img{max-height:55vh}.pb{max-width:none;flex:1;overflow:auto}.pop .nav{top:27vh}}
.post:hover .cap,.post:focus-visible .cap{opacity:1}
.l-masonry .track{display:block;columns:var(--c);column-gap:var(--gap)}
.l-masonry .post{aspect-ratio:auto;break-inside:avoid;margin-bottom:var(--gap)}
.l-masonry .post img{height:auto}
.l-masonry .ph{aspect-ratio:1}
.l-slider .track,.l-carousel .track{display:grid;grid-auto-flow:column;grid-template-columns:none;grid-auto-columns:calc((100% - (var(--c) - 1) * var(--gap)) / var(--c));overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;scrollbar-width:none}
.track::-webkit-scrollbar{display:none}
.l-slider .track>*,.l-carousel .track>*{scroll-snap-align:start}
.l-carousel .track{grid-auto-columns:100%}
.l-carousel .post{aspect-ratio:16/10}
.l-carousel .cap{opacity:1;font-size:14px;padding:40px 16px 14px}
.nav{position:absolute;top:50%;margin-top:-34px;width:36px;height:36px;border-radius:50%;border:1px solid var(--line);background:var(--bg);color:var(--fg);cursor:pointer;padding:6px;box-shadow:0 2px 6px #0002;opacity:.92}
.nav:hover{opacity:1}
.nav svg{width:100%;height:100%;display:block}
.prev{inset-inline-start:8px}.next{inset-inline-end:8px}.next svg,[dir=rtl] .prev svg{transform:scaleX(-1)}
[dir=rtl] .next svg{transform:none}
.rv{position:relative;display:flex;flex-direction:column;gap:8px;padding:16px;border-radius:14px;background:var(--bg);border:1px solid var(--line)}
.rv .av{width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-weight:600;color:var(--mut);background:var(--line)}
.rv .pa{padding:0}
.rv .hn span{font-size:12px}
.rt{white-space:pre-line;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
.l-masonry .rv{break-inside:avoid;margin-bottom:var(--gap)}
.rr{padding:8px 10px;border-inline-start:3px solid var(--line);color:var(--mut);font-size:13px;white-space:pre-line}
.rr b{display:block;color:var(--fg);font-size:12px;margin-bottom:2px}
.st{position:relative;display:inline-block;font-size:16px;line-height:1;letter-spacing:1px;color:var(--line);white-space:nowrap}
.st::before,.st i::before{content:"★★★★★"}
.st i{position:absolute;top:0;bottom:0;inset-inline-start:0;overflow:hidden;color:#fbbc04}
.rs{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.sm{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.sm .hn{gap:4px}
.sm .rc{color:var(--mut);font-size:13px}
.srcs,.ctas{display:flex;align-items:center;gap:6px}
.sm .pi{position:static;width:20px;height:20px;padding:2px;flex:none}
.sm.one{justify-content:flex-start}
.sm.one .hn{flex:1;min-width:0}
.sm.one .pi{width:32px;height:32px;padding:5px}
.sm a.sl{width:34px;height:34px;padding:7px;border:1px solid var(--line);border-radius:999px}
.rec{display:inline-flex;align-self:flex-start;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;background:#e7f0ff;color:#1b5fd1}
.rec svg{width:14px;height:14px}
.rec.no{background:var(--line);color:var(--mut)}
.rec.no svg{transform:rotate(180deg)}
.rn{font-size:18px;color:var(--fg)}
.ft{display:flex;justify-content:flex-end;padding-top:6px}
.badge{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--mut);text-decoration:none}
.badge:hover{color:var(--fg)}
.badge img{width:14px;height:14px;display:block}
.chat{position:fixed;bottom:var(--apai-bottom,20px);z-index:2147483000;display:flex;flex-direction:column;align-items:flex-end;gap:12px}
.chat.right{right:20px}.chat.left{left:20px;align-items:flex-start}
.fab{width:56px;height:56px;border-radius:50%;border:0;background:var(--ac);color:var(--acf);padding:14px;cursor:pointer;box-shadow:0 4px 14px #0004}
.fab svg{width:100%;height:100%;display:block}
a.fab{display:block;box-sizing:border-box}
.menu{min-width:220px;background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:14px;padding:8px;box-shadow:0 8px 30px #0003}
.menu[hidden]{display:none}
.mh{font-weight:600;padding:6px 8px 8px}
.ch{display:flex;align-items:center;gap:10px;padding:8px;border-radius:10px;color:inherit;text-decoration:none}
.ch:hover{background:var(--card)}
.dot{width:32px;height:32px;border-radius:50%;padding:7px;color:#fff;display:flex}
.dot svg{width:100%;height:100%}
.menu .ft{padding:6px 4px 2px;justify-content:center}
@media (prefers-reduced-motion:reduce){.post img,.cap{transition:none}.track{scroll-behavior:auto}}
/* Polaroid: white frames, a slight tilt that straightens on hover, handwritten captions; reviews as sticky notes. */
.s-polaroid{--paper:#fff;--hand:"Bradley Hand","Segoe Print","Noteworthy","Chalkboard SE",cursive}
.t-dark.s-polaroid{--paper:#2e2e33}
@media (prefers-color-scheme:dark){.t-auto.s-polaroid{--paper:#2e2e33}}
.s-polaroid .track{padding:6px 6px 12px}
.s-polaroid .post{background:var(--paper);padding:8px 8px 0;border-radius:3px;overflow:visible;aspect-ratio:auto;box-shadow:0 1px 2px #0002,0 10px 18px -10px #0006;transform:rotate(var(--tilt,0deg));transition:transform .25s}
.s-polaroid .track>:nth-child(3n+1){--tilt:-1.6deg}
.s-polaroid .track>:nth-child(3n+2){--tilt:1.1deg}
.s-polaroid .track>:nth-child(3n){--tilt:-.5deg}
.s-polaroid .post:hover,.s-polaroid .post:focus-visible{transform:rotate(0deg) scale(1.02);z-index:1}
.s-polaroid .post img,.s-polaroid .ph{aspect-ratio:1;height:auto;border-radius:1px}
.s-polaroid .post:hover img{transform:none}
.s-polaroid.l-carousel .post img,.s-polaroid.l-carousel .ph{aspect-ratio:16/10}
.s-polaroid.l-masonry .post img{aspect-ratio:auto}
.s-polaroid .cap,.s-polaroid.l-carousel .cap{display:block;position:static;opacity:1;background:none;color:var(--fg);padding:10px 2px 12px;font:16px/1.25 var(--hand)}
.s-polaroid .ct{-webkit-line-clamp:1}
.s-polaroid .cnt{font:600 12px/1 system-ui,sans-serif;color:var(--mut)}
.s-polaroid .pi{top:14px;right:14px}
.s-polaroid .play{top:14px;left:14px}
.s-polaroid .rv{border:0;border-radius:2px;background:#fff1a6;color:#2b2b2b;box-shadow:0 10px 18px -12px #0007;transform:rotate(var(--tilt,0deg))}
.s-polaroid .track>.rv:nth-child(3n+2){background:#ffd6e0}
.s-polaroid .track>.rv:nth-child(3n){background:#cdeeff}
.s-polaroid .rv .hn b{font:18px/1.1 var(--hand)}
.s-polaroid .rv .hn span,.s-polaroid .rr{color:#5b5b5b}
.s-polaroid .rr{border-color:#0002}
.s-polaroid .rr b{color:#2b2b2b}
.s-polaroid .rv .av{background:#0001;color:#5b5b5b}
.s-polaroid .hd .hn b,.s-polaroid .sm .rn{font-family:var(--hand);font-size:22px;font-weight:400}

/* Editorial: serif type, tall photos with the caption underneath, reviews as pull-quotes. */
.s-editorial{--serif:"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif;font-family:var(--serif)}
.s-editorial .post{aspect-ratio:auto;overflow:visible;background:none;border-radius:0}
.s-editorial .post img,.s-editorial .ph{aspect-ratio:4/5;height:auto;border-radius:0}
.s-editorial.l-carousel .post img,.s-editorial.l-carousel .ph{aspect-ratio:16/9}
.s-editorial.l-masonry .post img{aspect-ratio:auto}
.s-editorial .post:hover img{transform:none;opacity:.88}
.s-editorial .post img{transition:opacity .2s}
.s-editorial .cap,.s-editorial.l-carousel .cap{display:block;position:static;opacity:1;background:none;color:var(--fg);padding:10px 0 0;font-size:15px;line-height:1.45}
.s-editorial .ct{-webkit-line-clamp:2}
.s-editorial .cnt{font:12px/1 system-ui,sans-serif;color:var(--mut);margin-bottom:6px}
.s-editorial .pi{top:8px;right:8px;background:none;box-shadow:none;filter:drop-shadow(0 1px 2px #0009)}
.s-editorial .hd{border-bottom:1px solid var(--line);padding-bottom:14px;margin-bottom:18px}
.s-editorial .hd .hn b{font-size:22px;font-weight:600;letter-spacing:-.01em}
.s-editorial .hd>.av{box-shadow:none}
.s-editorial .fl,.s-editorial .out{background:none;color:var(--fg);border-radius:0;padding:6px 0;border-bottom:2px solid var(--ac);font:600 15px/1 var(--serif)}
.s-editorial .fl:hover,.s-editorial .out:hover{filter:none;color:var(--ac)}
.s-editorial .mb{background:none;border-radius:0;border-bottom:1px solid var(--fg);padding:6px 2px;font:15px/1 var(--serif)}
.s-editorial .rv{background:none;border:0;border-top:1px solid var(--line);border-radius:0;padding:18px 0 8px}
.s-editorial .rv::before{content:"\\201C";font:72px/.6 var(--serif);color:var(--ac);height:28px}
.s-editorial .rt{font-size:18px;line-height:1.5;font-style:italic}
.s-editorial .rv .st{font-size:13px}
.s-editorial .sm .rn{font-size:30px;font-weight:600}
.s-editorial .sm{border-bottom:1px solid var(--line);padding-bottom:14px}

/* Pop: ink outlines, hard offset shadows, an accent caption strip and tinted review cards. */
.s-pop .track{padding:2px 8px 10px 2px}
.s-pop .post,.s-pop .rv{border:2px solid var(--fg);border-radius:14px;box-shadow:4px 4px 0 var(--fg);transition:transform .15s,box-shadow .15s}
.s-pop .post:hover,.s-pop .post:focus-visible{transform:translate(-2px,-2px);box-shadow:6px 6px 0 var(--fg)}
.s-pop .post:hover img{transform:none}
.s-pop .post{aspect-ratio:auto;background:var(--ac)}
.s-pop .post img,.s-pop .ph{aspect-ratio:1;height:auto}
.s-pop.l-carousel .post img,.s-pop.l-carousel .ph{aspect-ratio:16/10}
.s-pop.l-masonry .post img{aspect-ratio:auto}
.s-pop .cap,.s-pop.l-carousel .cap{display:block;position:static;opacity:1;background:var(--ac);color:var(--acf);padding:9px 12px 10px;font-size:13px;font-weight:700;border-top:2px solid var(--fg)}
.s-pop .ct{-webkit-line-clamp:1}
.s-pop .cnt{color:inherit;opacity:.85}
.s-pop .pi{border:2px solid var(--fg);box-shadow:none;width:26px;height:26px}
.s-pop .fl,.s-pop .mb,.s-pop .out{border:2px solid var(--fg);border-radius:12px;box-shadow:3px 3px 0 var(--fg);font-weight:800;padding:10px 18px}
.s-pop .fl:hover,.s-pop .mb:hover,.s-pop .out:hover{filter:none;transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--fg)}
.s-pop .mb{background:var(--bg)}
.s-pop .hd>.av{box-shadow:none;border:2px solid var(--fg)}
.s-pop .hd .hn b{font-size:18px;font-weight:800}
.s-pop .hi{border:2px solid var(--fg);background:var(--bg)}
.s-pop .rv{background:color-mix(in srgb,var(--ac) 14%,var(--bg))}
.s-pop .track>.rv:nth-child(3n+2){background:color-mix(in srgb,#ffb703 24%,var(--bg))}
.s-pop .track>.rv:nth-child(3n){background:color-mix(in srgb,#06d6a0 20%,var(--bg))}
.s-pop .rv .av{border:2px solid var(--fg)}
.s-pop .sm .rn{font-size:28px;font-weight:900}
.s-pop .nav{border:2px solid var(--fg);box-shadow:3px 3px 0 var(--fg);opacity:1}
@media (prefers-reduced-motion:reduce){.s-polaroid .post,.s-polaroid .rv,.s-pop .post{transition:none;transform:none}}
`;
