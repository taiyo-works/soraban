// 見本の HTML を組み立てる（Sprint 49）。実行: node docs/design/reboot/build-mock.mjs
// 同じ部品（ヘッダー・下のタブ・左の列・状態の印・地図の図）を全画面で共有するため、1 か所から書き出す。出力は静的な HTML（外部通信なし）。
// 画面の文言は架空（機体・氏名・場所）。法令・DIPS の事実の文は新しく書かない（出どころは README）。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));

// ---- 記号（形が違う：済=丸にチェック、要対応=三角に！、異常=八角に×、未送信・未=破線の丸）----
const S = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const mk = {
  safe: `<svg class="mk safe" ${S}><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff" stroke-width="2.4"/></svg>`,
  warn: `<svg class="mk warn" ${S}><path d="M12 2.8l10 17.4H2z" fill="currentColor" stroke="currentColor" stroke-width="1.5"/><path d="M12 9.5v5M12 17.4v.1" stroke="#fff" stroke-width="2.4"/></svg>`,
  danger: `<svg class="mk danger" ${S}><path d="M8 2h8l6 6v8l-6 6H8l-6-6V8z" fill="currentColor" stroke="none"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" stroke-width="2.4"/></svg>`,
  info: `<svg class="mk info" ${S}><circle cx="12" cy="12" r="9.5" stroke-dasharray="3.5 2.6" stroke-width="2"/><path d="M12 16V8M8.5 11.5L12 8l3.5 3.5" stroke-width="2.2"/></svg>`,
  todo: `<svg class="mk todo" ${S}><circle cx="12" cy="12" r="9.5" stroke-dasharray="3.5 2.6" stroke-width="2"/></svg>`,
  unk: `<svg class="mk todo" ${S}><rect x="3" y="3" width="18" height="18" rx="3" stroke-dasharray="3.5 2.6" stroke-width="2"/><path d="M9.6 9.4a2.6 2.6 0 115 .9c-.5 1.2-2.6 1.4-2.6 3M12 17v.1" stroke-width="2"/></svg>`,
};
const ic = {
  today: `<svg width="24" height="24" ${S}><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.6" fill="currentColor" stroke="none"/></svg>`,
  flight: `<svg width="24" height="24" ${S}><path d="M21 3L3 10.5l7 2.5 2.5 7z"/><path d="M10 13l11-10"/></svg>`,
  map: `<svg width="24" height="24" ${S}><path d="M9 4L3 6.2v14L9 18l6 2.2 6-2.2v-14L15 6.2z"/><path d="M9 4v14M15 6.2v14"/></svg>`,
  ledger: `<svg width="24" height="24" ${S}><path d="M5 4.5h11.5A2.5 2.5 0 0119 7v13H7.5A2.5 2.5 0 015 17.5z"/><path d="M5 17.5a2.5 2.5 0 012.5-2.5H19M9 8.5h6"/></svg>`,
  chev: `<svg width="24" height="24" ${S}><path d="M9 6l6 6-6 6"/></svg>`,
  back: `<svg width="24" height="24" ${S}><path d="M15 6l-6 6 6 6"/></svg>`,
  down: `<svg width="20" height="20" ${S}><path d="M6 9l6 6 6-6"/></svg>`,
  plus: `<svg width="20" height="20" ${S}><path d="M12 5v14M5 12h14"/></svg>`,
  layers: `<svg width="22" height="22" ${S}><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5M3 16.5l9 5 9-5" /></svg>`,
  poly: `<svg width="22" height="22" ${S}><path d="M5 8l8-4 6 6-3 9-10 1z"/></svg>`,
  circle: `<svg width="22" height="22" ${S}><circle cx="12" cy="12" r="8"/><path d="M12 12h8"/></svg>`,
  path: `<svg width="22" height="22" ${S}><path d="M4 18l5-9 5 6 6-10"/><circle cx="4" cy="18" r="1.4" fill="currentColor"/><circle cx="20" cy="5" r="1.4" fill="currentColor"/></svg>`,
  undo: `<svg width="22" height="22" ${S}><path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 010 8h-3"/></svg>`,
  redo: `<svg width="22" height="22" ${S}><path d="M15 7l5 5-5 5"/><path d="M20 12H10a6 6 0 000 8h3"/></svg>`,
  close: `<svg width="22" height="22" ${S}><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>`,
  copy: `<svg width="20" height="20" ${S}><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/></svg>`,
  up: `<svg width="20" height="20" ${S}><path d="M12 19V6M6 11l6-6 6 6"/></svg>`,
};
const logo = `<img src="../../brand/futuretec-logo-mark.png" alt="フューチャーテック" width="38" height="30">`;

// ---- 共通の部品 ----
const unsent = (n) => `<a class="unsent" href="#" aria-label="未送信 ${n} 件"><span>${mk.info.replace('class="mk info"', 'class="mk info" style="width:18px;height:18px"')}未送信 ${n}</span></a>`;
const dipsState = `<a class="dips pc-only" href="#" data-role="dips-state" aria-label="DIPS への通報は手動です"><svg class="mk todo" ${S} style="width:16px;height:16px"><circle cx="12" cy="12" r="9" stroke-dasharray="3.5 2.6" stroke-width="2.4"/></svg>DIPS 手動</a>`;
const acct = `<a class="acct" href="#" aria-label="アカウント"><span class="av">管</span><span class="nm">運航 管理子</span><span class="caret nm" style="display:none">${ic.down}</span></a>`;
const hdPC = (left) => `<header class="hd" data-role="header">${left}<div class="hd-right">${dipsState}${unsent(2)}${acct}</div></header>`;
const hdToday = hdPC(`<a class="brand" href="#">${logo}<span>そらばん</span></a>`);
const hdSub = (title) => `<header class="hd" data-role="header"><a class="back" href="#">${ic.back}<span>戻る</span></a><span class="hd-title sp">${title}</span><a class="brand pc-only" href="#">${logo}<span>そらばん</span></a><div class="hd-right">${dipsState}${unsent(2)}${acct}</div></header>`;
const nav = (cur) => [["today", "今日"], ["flight", "飛行"], ["map", "地図"], ["ledger", "台帳"]].map(([k, l]) => `<a class="nav" href="#" ${k === cur ? 'aria-current="page"' : ""}>${ic[k]}<span>${l}</span></a>`);
const rail = (cur) => `<nav class="rail" aria-label="メニュー">${nav(cur).join("")}</nav>`;
const tabbar = (cur) => `<nav class="tabbar" aria-label="メニュー" data-role="tabbar">${nav(cur).join("")}</nav>`;
const head = (title) => `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} — そらばん V1 見本</title><link rel="stylesheet" href="reboot.css"></head>`;

// ---- 地図の図（静的な SVG。架空の地形。外部の読み込みなし）----
const defs = (id) => `<defs>
 <pattern id="${id}-did" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="9" height="9" fill="#B0307A" fill-opacity=".10"/><rect width="2.4" height="9" fill="#B0307A" fill-opacity=".55"/></pattern>
 <pattern id="${id}-air" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#6A3D9A" fill-opacity=".08"/><path d="M0 0H12M0 0V12" stroke="#6A3D9A" stroke-opacity=".6" stroke-width="1.6"/></pattern>
 <pattern id="${id}-law" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#0B7A75" fill-opacity=".08"/><circle cx="4.5" cy="4.5" r="1.7" fill="#0B7A75" fill-opacity=".8"/></pattern>
</defs>`;
function mapSvg(W, H, o = {}) {
  const id = o.id ?? "m", cx = o.cx ?? W / 2, cy = o.cy ?? H / 2, s = o.s ?? 1, bg = o.bg ?? "land", layers = o.layers ?? { did: 1, air: 1, law: 1, own: 1 }, edit = o.edit ?? true, compact = o.compact;
  const X = (f) => (f * W).toFixed(1), Y = (f) => (f * H).toFixed(1);
  const land = bg === "aerial" ? "#8E9484" : bg === "std" ? "#F2EFE6" : "#EEF0EC", water = bg === "aerial" ? "#6F7C80" : "#D6DEE6", blk = bg === "aerial" ? "#7F8575" : bg === "std" ? "#E6E1D2" : "#E3E6E0", road = bg === "aerial" ? "#B7B8A6" : "#FFFFFF";
  let g = defs(id) + `<rect width="${W}" height="${H}" fill="${land}"/>`;
  // 川（斜めの水面）
  g += `<path d="M${X(-0.05)} ${Y(0.18)} C ${X(0.3)} ${Y(0.12)}, ${X(0.55)} ${Y(0.34)}, ${X(1.05)} ${Y(0.28)} L ${X(1.05)} ${Y(0.40)} C ${X(0.58)} ${Y(0.46)}, ${X(0.3)} ${Y(0.26)}, ${X(-0.05)} ${Y(0.32)}Z" fill="${water}"/>`;
  // 街区と道路
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
    const x = (i / 9) * W * 1.05 - 6, y = H * 0.46 + (j / 7) * H * 0.62 - 4;
    g += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(W / 9 - 10).toFixed(1)}" height="${(H * 0.62 / 7 - 10).toFixed(1)}" rx="3" fill="${blk}"/>`;
  }
  g += `<path d="M${X(0)} ${Y(0.62)} L ${X(1)} ${Y(0.56)} M${X(0.28)} ${Y(0.4)} L ${X(0.34)} ${Y(1)} M${X(0.7)} ${Y(0.3)} L ${X(0.64)} ${Y(1)}" stroke="${road}" stroke-width="${W > 600 ? 9 : 7}" fill="none" stroke-linecap="round"/>`;
  g += `<path d="M${X(0.52)} ${Y(0.2)} L ${X(0.5)} ${Y(1)}" stroke="${road}" stroke-width="5" fill="none"/>`;
  if (layers.did) g += `<g data-layer="did"><path d="M${X(-0.05)} ${Y(0.68)} L ${X(0.42)} ${Y(0.62)} L ${X(0.5)} ${Y(0.84)} L ${X(0.36)} ${Y(1.05)} L ${X(-0.05)} ${Y(1.05)}Z" fill="url(#${id}-did)" stroke="#B0307A" stroke-width="2.4"/></g>`;
  if (layers.air) g += `<g data-layer="airport"><path d="M${X(0.66)} ${Y(0.04)} L ${X(1.06)} ${Y(0.04)} L ${X(1.06)} ${Y(0.2)} L ${X(0.7)} ${Y(0.18)}Z" fill="url(#${id}-air)" stroke="#6A3D9A" stroke-width="2.4" stroke-dasharray="14 8"/></g>`;
  if (layers.law) g += `<g data-layer="law"><circle cx="${X(0.8)}" cy="${Y(0.8)}" r="${(Math.min(W, H) * 0.13).toFixed(1)}" fill="url(#${id}-law)" stroke="#0B7A75" stroke-width="2.6" stroke-dasharray="12 4 2 4"/><circle cx="${X(0.8)}" cy="${Y(0.8)}" r="4" fill="#0B7A75"/></g>`;
  if (layers.own) g += `<g data-layer="own"><path d="M${X(0.05)} ${Y(0.47)} L ${X(0.27)} ${Y(0.46)} L ${X(0.29)} ${Y(0.56)} L ${X(0.07)} ${Y(0.58)}Z" fill="#222222" fill-opacity=".08" stroke="#222222" stroke-width="2"/><g transform="translate(${X(0.09)} ${Y(0.435)})"><rect width="52" height="22" rx="4" fill="#fff" stroke="#222" stroke-width="1.5"/><text x="26" y="16" text-anchor="middle" font-size="13" font-weight="700" fill="#222" font-family="Noto Sans JP, sans-serif">1/10</text></g></g>`;
  if (edit === "shape") {
    const r = Math.min(W, H) * 0.3;
    const P = [[-0.9, -0.5], [0.2, -1.0], [1.0, -0.2], [0.8, 0.8], [-0.7, 0.7]].map(([a, b]) => [cx + a * r, cy + b * r * 0.8]);
    const d = "M" + P.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L ") + "Z";
    g += `<g data-role="editing"><path d="${d}" fill="#222222" fill-opacity=".12" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#222222" stroke-width="3" stroke-linejoin="round"/></g>`;
  } else if (edit) {
    const r = Math.min(W, H) * 0.16 * s;
    const P = [[-0.9, -0.5], [0.2, -1.0], [1.0, -0.2], [0.8, 0.8], [-0.7, 0.7]].map(([a, b]) => [cx + a * r, cy + b * r * 0.8]);
    const d = "M" + P.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L ") + "Z";
    g += `<g data-role="editing"><path d="${d}" fill="#222222" fill-opacity=".12" stroke="#fff" stroke-width="8" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#222222" stroke-width="3.5" stroke-linejoin="round"/>`;
    P.forEach((p, i) => { const q = P[(i + 1) % P.length]; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; g += `<path d="M${mx} ${my - 7} l7 7 -7 7 -7 -7z" fill="#fff" stroke="#222" stroke-width="2"/>`; });
    P.forEach((p, i) => { const sel = i === 2; g += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${sel ? 15 : 12}" fill="${sel ? "#1F5FE0" : "#fff"}" stroke="${sel ? "#fff" : "#222"}" stroke-width="${sel ? 4 : 3}"/><text x="${p[0].toFixed(1)}" y="${(p[1] + 5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="${sel ? "#fff" : "#222"}" font-family="Noto Sans JP, sans-serif">${i + 1}</text>`; });
    g += `</g>`;
  }
  if (!compact) g += `<g transform="translate(${o.scaleX ?? 16} ${H - (o.scaleY ?? 24)})" font-family="Noto Sans JP, sans-serif"><path d="M0 0H100M0 -6V0M100 -6V0" stroke="#222" stroke-width="2" fill="none"/><text x="108" y="4" font-size="13" font-weight="700" fill="#222">200 m</text></g>`;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="地図の見本（架空の図形）">${g}</svg>`;
}
const swatch = (kind) => {
  const t = { did: ["#B0307A", 'fill="url(#sw-did)"', ""], airport: ["#6A3D9A", 'fill="url(#sw-air)"', 'stroke-dasharray="7 4"'], law: ["#0B7A75", 'fill="url(#sw-law)"', 'stroke-dasharray="6 2 1.5 2"'], urgent: ["#5E7A1E", 'fill="#fff"', 'stroke-dasharray="1.5 3.5" stroke-linecap="round"'], own: ["#222222", 'fill="#222" fill-opacity=".08"', ""] }[kind];
  return `<svg class="sw" viewBox="0 0 40 28" aria-hidden="true"><defs><pattern id="sw-did" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="7" height="7" fill="#B0307A" fill-opacity=".10"/><rect width="2.2" height="7" fill="#B0307A" fill-opacity=".6"/></pattern><pattern id="sw-air" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#6A3D9A" fill-opacity=".08"/><path d="M0 0H8M0 0V8" stroke="#6A3D9A" stroke-opacity=".65" stroke-width="1.4"/></pattern><pattern id="sw-law" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#0B7A75" fill-opacity=".08"/><circle cx="3.5" cy="3.5" r="1.4" fill="#0B7A75" fill-opacity=".85"/></pattern></defs><rect x="2" y="2" width="36" height="24" rx="3" ${t[1]} stroke="${t[0]}" stroke-width="${kind === "own" ? 3 : 2.4}" ${t[2]}/></svg>`;
};
const bgThumb = (kind) => mapSvg(120, 52, { id: "t" + kind, bg: kind, edit: false, compact: true, layers: {} });

// ---- 今日 ----
function itemRow(state, word, title, sub) {
  return `<li><a class="item" href="#" data-role="item" data-state="${state}">${mk[state]}<div><div class="t"><b class="st-${state}">${word}</b>${title}</div><div class="s">${sub}</div></div><span class="chev">${ic.chev}</span></a></li>`;
}
const itemsAll = [
  ["danger", "異常", "堤防の点検（16:00）", "飛行前点検でプロペラの傷を記録しました"],
  ["warn", "未通報", "河川敷の空撮（13:30）", "DIPS への通報がまだ記録されていません"],
  ["warn", "確認待ち", "橋梁の撮影（1/6）", "運航管理者の確認を待っています"],
  ["warn", "期限", "操縦者の技能証明", "有効期限を確認する（41 日後）"],
  ["info", "未送信 2 件", "この端末の記録", "圏外のあいだ端末に置いています。通信できると送ります"],
];
const flightCard = (o) => `<a class="fc ${o.stop ? "stop" : ""}" href="#" data-role="flight-card" data-stage="${o.stage}">
  <div class="top"><span class="time">${o.time}</span><span class="tag ${o.stop ? "danger" : "warn"}">${mk[o.stop ? "danger" : "warn"]}${o.stop ? "異常" : "要対応"}</span></div>
  <div class="ttl">${o.title}</div><div class="meta">${o.meta}</div>
  <div class="prog"><div class="lbl"><span>段階 <b>${o.stage}</b> / 6　${o.stageName}</span></div><div class="bar" role="img" aria-label="6 段階のうち ${o.done} 段階が済"><i style="width:${(o.done / 6) * 100}%"></i></div></div>
  <div class="next">${o.next}</div></a>`;
const cardA = flightCard({ time: "13:30–14:00", title: "河川敷の空撮", meta: "機体 JU0001（Mavic 3 Enterprise）", stage: 3, done: 2, stageName: "通報", next: "次：DIPS に転記して、受付番号を記録する" });
const cardB = flightCard({ time: "16:00–16:30", title: "堤防の点検", meta: "機体 JU0002（Matrice 350 RTK）", stage: 4, done: 3, stageName: "飛行前点検", stop: true, next: "停止中：点検の異常を確認してください" });
const todayMain = `<main class="main" id="main">
 <div class="page-head split"><div class="ph-t"><h1>今日</h1><span class="date">1/5（火）</span></div><a class="btn primary" href="#" data-role="primary">${ic.plus}飛行を作る</a></div>
 <div class="today-grid">
  <section aria-labelledby="h-items"><div class="sec-head"><h2 id="h-items">対応が必要な事項</h2><span class="n">5 件</span></div>
   <ul class="items" data-role="items">${itemsAll.map((r, i) => (i >= 3 ? `<span class="hide-sp" style="display:contents">${itemRow(...r)}</span>` : itemRow(...r))).join("")}
   <li class="hide-pc"><a class="item more" href="#"><span>ほか 2 件を見る</span><span class="chev">${ic.chev}</span></a></li></ul></section>
  <section aria-labelledby="h-fl"><div class="sec-head"><h2 id="h-fl">今日の飛行</h2><span class="n">2 件</span></div>
   <div class="cards">${cardA}${cardB}</div>
   </section>
 </div></main>`;
const todayPage = head("今日") + `<body><div class="app">${hdToday}${rail("today")}${todayMain}${tabbar("today")}</div></body></html>`;

// ---- 飛行のカード ----
const sections = {
  facts: `<ul class="facts"><li><span class="k">日時</span><span class="v">1/5（火）13:30–14:00</span></li><li><span class="k">機体</span><span class="v">JU0001（Mavic 3 Enterprise）</span></li><li><span class="k">操縦者</span><span class="v">運航 管理子</span></li><li><span class="k">飛行の方法</span><span class="v">目視外飛行</span></li><li><span class="k">高度</span><span class="v">60 m</span></li></ul>`,
};
const thumbBox = `<div class="thumb">${mapSvg(360, 148, { id: "ft", cx: 180, cy: 74, compact: true, edit: "shape", layers: { did: 1, air: 0, law: 0, own: 0 } })}</div>`;
const judgeLine = `<div class="judge" data-role="judge-line">${mk.unk.replace('class="mk todo"', 'class="mk todo" style="margin-top:1px"')}<span><b>判定（参考）</b><br>未確認の項目があります（4 件）。判定は参考情報です。</span></div>`;
const foldDone = (n, name, when, extra = "", body = "") => `<details class="fold" data-role="fold"><summary class="w">${mk.safe}<span class="stw st-safe">済</span><span class="nm"><small>${n}</small>${name}${extra}</span><span class="when">${when}</span><span class="caret">${ic.down}</span></summary><div class="body">${body}</div></details>`;
const stageTitle = (n, name, tag) => `<div class="hdr"><h2><small>${n}</small>${name}</h2>${tag}</div>`;
const todoRow = (n, name, why = "") => `<div class="todo-row ${why ? "has-why" : ""}" data-role="todo">${mk.todo}<span class="nm"><small>${n}</small>${name}</span><span class="tag todo">未</span>${why ? `<span class="why" data-role="why">${why}</span>` : ""}</div>`;
const flightHeader = (statusTag) => `<div class="page-head"><h1>河川敷の空撮</h1></div>
 <p class="note" style="margin-top:2px">1/5（火）13:30–14:00　機体 JU0001</p>`;
const progressBlock = (n, name, done) => `<div class="prog" style="margin-top:14px"><div class="lbl"><span>段階 <b>${n}</b> / 6　${name}</span></div><div class="bar" role="img" aria-label="6 段階のうち ${done} 段階が済"><i style="width:${(done / 6) * 100}%"></i></div></div>`;
const kvCopy = (k, v) => `<li><div><span class="k">${k}</span><span class="v">${v}</span></div><button class="btn ghost" type="button" aria-label="${k}をコピー">${ic.copy}コピー</button></li>`;
const stage3 = `<section class="stage open" data-role="stage" data-open="true" aria-labelledby="s3">
  ${stageTitle(3, "通報", `<span class="tag warn">${mk.warn}要対応</span>`).replace("<h2>", '<h2 id="s3">')}
  <p class="lead">飛行計画の通報は、利用者本人が DIPS 2.0 などの公式の手続きで行います。下の値を DIPS に転記し、DIPS に出た受付番号をここに記録してください。</p>
  <ul class="kv" data-role="copy-list">${kvCopy("日時", "1/5　13:30–14:00")}${kvCopy("飛行の範囲", "多角形 5 点（0.42 ha）")}${kvCopy("高度", "60 m")}${kvCopy("機体", "JU0001")}${kvCopy("操縦者", "運航 管理子")}</ul>
  <div class="field"><label for="rcpt">受付番号（DIPS の画面に出た番号）</label><input id="rcpt" class="input" inputmode="numeric" placeholder="DIPS に出た番号を入力"></div>
  <div style="margin-top:16px"><button class="btn primary block" type="button" data-role="primary">受付番号を記録する</button></div></section>`;
const flightPage = head("飛行のカード") + `<body><div class="app">${hdSub("飛行")}${rail("flight")}<main class="main" id="main">
 ${flightHeader()}
 <div class="flight-grid"><div>
  ${progressBlock(3, "通報", 2)}
  ${judgeLine}
  <div class="stages" data-role="stages">
   ${foldDone(1, "範囲と日時", "1/4 10:42", "", "多角形 5 点・1/5 13:30–14:00・高度 60 m。")}
   ${foldDone(2, "運航管理者の確認", "1/4 11:20", `<br><span class="tag self">◇ 自己確認</span>`, "承認：運航 管理子（運航管理者）。依頼と承認が同じ人のため、自己確認として記録しています。")}
   ${stage3}
   ${todoRow(4, "飛行前点検")}${todoRow(5, "離陸・着陸")}${todoRow(6, "飛行後点検と日誌")}
  </div></div>
  <aside class="aside" aria-label="この飛行"><h2 class="sr">この飛行</h2>${sections.facts}${thumbBox}</aside></div>
 </main>${tabbar("flight")}</div></body></html>`;

const stage1Open = `<section class="stage open" data-role="stage" data-open="true" aria-labelledby="s1">
  ${stageTitle(1, "範囲と日時", `<span class="tag warn">${mk.warn}差し戻し</span>`).replace("<h2>", '<h2 id="s1">')}
  <p class="lead" data-role="return-reason"><b>差し戻しの理由（1/4 11:20）：</b>高度の記載を確かめてください。</p>
  <div class="field"><label for="alt">高度（m）</label><input id="alt" class="input" value="60" inputmode="numeric"></div>
  <div class="field"><label>飛行の方法</label><div class="chips"><span class="chip" aria-pressed="false">目視内</span><span class="chip" aria-pressed="true">${ic.check}&nbsp;目視外</span><span class="chip" aria-pressed="false">夜間</span></div></div>
  <div class="thumb" style="margin-top:16px">${mapSvg(360, 148, { id: "fr", cx: 180, cy: 74, compact: true, edit: "shape", layers: { did: 1, air: 0, law: 0, own: 0 } })}</div>
  <div style="margin-top:16px"><button class="btn primary block" type="button" data-role="primary">訂正して、確認を依頼する</button></div></section>`;
const returnedPage = head("飛行のカード（差し戻し）") + `<body><div class="app">${hdSub("飛行")}${rail("flight")}<main class="main" id="main">
 ${flightHeader()}
 <div class="flight-grid"><div>
  ${progressBlock(2, "運航管理者の確認（差し戻し）", 1)}
  <div class="stages" data-role="stages">
   <details class="fold" data-role="fold"><summary>${mk.warn}<span class="nm"><small>2</small>運航管理者の確認</span><span class="when">1/4 11:20<br><span class="tag warn" style="margin-top:2px">差し戻し</span></span><span class="caret">${ic.down}</span></summary><div class="body">差し戻し：高度の記載を確かめてください（運航 管理子）。</div></details>
   ${stage1Open}
   ${todoRow(3, "通報", "段階 2 の承認が済むまで、通報の操作は出ません。")}
   ${todoRow(4, "飛行前点検")}${todoRow(5, "離陸・着陸")}${todoRow(6, "飛行後点検と日誌")}
  </div></div>
  <aside class="aside" aria-label="この飛行"><h2 class="sr">この飛行</h2>${sections.facts}${thumbBox}</aside></div>
 </main>${tabbar("flight")}</div></body></html>`;

// ---- 現場（5 離陸・着陸。data-mode="field"）----
const fieldPage = `<!doctype html><html lang="ja" data-mode="field"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>現場 — そらばん V1 見本</title><link rel="stylesheet" href="reboot.css"></head><body><div class="field-app">
 <header class="hd fieldhd" data-role="header"><span class="fname">河川敷の空撮</span><a class="end" href="#" data-role="end">終了</a></header>
 <main class="fmain" id="main">
  <div class="phase"><div><div class="note">段階 5 / 6</div><b>離陸・着陸</b></div><span class="tag safe">${mk.safe}点検 済</span></div>
  <div class="bar" role="img" aria-label="6 段階のうち 4 段階が済"><i style="width:66.7%"></i></div>
  <div class="logrow" data-role="logrow">${mk.safe}<span class="t">離陸</span><span class="tm">13:32</span></div>
  <div class="note" style="font-size:var(--sb-fs-note);margin-top:-8px">飛行中 ● 経過 7 分</div>
  <div class="clock" aria-label="現在 13:39">13:39</div>
  <button class="bigbtn primary" type="button" data-role="primary">着陸を記録する</button>
  <div class="sbar" data-role="unsent-bar">${mk.info}未送信 2 件（圏外）</div>
  <a class="btn block" href="#" style="min-height:56px;font-size:1.125rem">事故・ヒヤリハットを記録する</a>
 </main></div></body></html>`;

// ---- 地図 ----
const toolRow = (cls) => `<div class="tools ${cls}" role="toolbar" aria-label="範囲の道具"><button class="tool" aria-pressed="true">${ic.poly}<span>多角形</span></button><button class="tool" aria-pressed="false">${ic.circle}<span>円</span></button><button class="tool" aria-pressed="false">${ic.path}<span>経路</span></button><button class="tool sep" aria-label="取り消し">${ic.undo}<span>戻す</span></button><button class="tool" aria-label="やり直し">${ic.redo}<span>進む</span></button></div>`;
const verts = [[1, "35.1214, 133.0488"], [2, "35.1221, 133.0502"], [3, "35.1215, 133.0519"], [4, "35.1203, 133.0514"], [5, "35.1204, 133.0494"]];
const vlist = (n) => `<ul class="vlist" data-role="vertex-list">${verts.slice(0, n).map(([i, xy]) => `<li ${i === 3 ? 'aria-selected="true"' : ""}><span class="no">${i}</span><span class="xy">${xy}</span><button class="del" type="button">この点を削除</button></li>`).join("")}</ul>`;
const metrics = `<div class="metrics"><div><b>0.42 ha</b><span>面積</span></div><div><b>286 m</b><span>周長</span></div><div><b>5</b><span>頂点</span></div></div>`;
const okline = `<div class="okline">${mk.safe.replace('class="mk safe"', 'class="mk safe" style="width:18px;height:18px"')}辺は交差していません</div>`;
const layerBtn = `<a class="pill float-layers" href="#" data-role="layer-button">${ic.layers}<span>レイヤー</span></a>`;
const sheet = (snap) => `<section class="sheet" data-snap="${snap}" data-role="sheet" aria-label="範囲の入力">
  <div class="grab"><i></i></div><div class="inner">
   <div class="row1"><div class="sum"><b>河川敷の空撮の範囲</b><span class="note">0.42 ha・頂点 5</span></div><button class="btn primary" type="button" data-role="primary">この範囲で決定</button></div>
   ${snap >= 2 ? `<div class="scroll">${metrics}${okline}<div class="lsec" style="margin-top:14px"><span>頂点の一覧</span><span>点 3 を選択中</span></div>${vlist(snap === 3 ? 5 : 2)}</div>` : ""}
   ${snap === 3 ? `<div class="scroll" style="margin-top:8px"><a class="btn block" href="#" style="margin-top:8px">前回の範囲を使う</a><a class="btn block" href="#" style="margin-top:8px">よく使う場所から選ぶ</a></div>` : ""}
  </div></section>`;
const layersPanel = () => {
  const row = (kind, name, sub, on) => `<div class="lrow">${swatch(kind)}<div><div class="nm">${name}</div><div class="sub">${sub}</div></div><span class="sw-on" role="switch" aria-checked="${on}">${on ? ic.check + "オン" : "オフ"}</span></div>`;
  return `<section class="layers" data-role="layer-panel" aria-label="レイヤー">
 <div class="lh"><h2>レイヤー</h2><button class="hd-hit pill" style="min-height:48px;padding:0 14px" type="button">${ic.close}<span>閉じる</span></button></div>
 <div class="lb">
  <div class="lsec"><span>まとめて切り替える</span></div>
  <div class="seg" role="group" aria-label="プリセット"><button type="button" aria-pressed="true" data-preset="report">通報用</button><button type="button" aria-pressed="false" data-preset="field">現場用</button></div>
  <div class="lsec"><span>背景（1 つを選ぶ）</span></div>
  <div class="bgs" role="radiogroup" aria-label="背景">
   <div class="bg" role="radio" aria-checked="false">${bgThumb("std")}標準<span class="chk">${ic.check}</span></div>
   <div class="bg" role="radio" aria-checked="true">${bgThumb("land")}淡色<span class="chk">${ic.check}</span></div>
   <div class="bg" role="radio" aria-checked="false">${bgThumb("aerial")}航空写真<span class="chk">${ic.check}</span></div>
  </div>
  <div class="lsec"><span>重ねる（個別にオン・オフ）</span></div>
  <div data-role="overlay-list">
   ${row("did", "DID（航空法第132条の85）", "公式データ・確認日 2026-10-18", true)}
   ${row("airport", "空港等周辺", "概算・確認日 2026-05-14", true)}
   ${row("law", "小型無人機等飛行禁止法 対象施設", "公式データ・確認日 2026-10-19", true)}
   <div class="lrow nodata" data-role="no-data">${swatch("urgent")}<div><div class="nm">緊急用務空域</div><div class="sub">データを収録していません。DIPS で確かめてください。</div></div><span class="tag todo" style="margin-top:10px">未収録</span></div>
   ${row("own", "自社の飛行", "この会社の予定と過去の飛行", true)}
  </div>
  <p class="note" style="margin-top:10px">収録のない地域は「未確認」と表示します。規制がないことを示すものではありません。</p>
 </div></section>`;
};
const mapPage = (opts) => {
  const snap = opts.snap ?? 1, layersOpen = !!opts.layers;
  const svgPC = mapSvg(800, 744, { id: "pc", cx: 400, cy: 400, s: 1.5 });
  const svgSP = mapSvg(375, 812, { id: "sp", cx: 188, cy: snap === 1 ? 380 : 190, s: 0.95, scaleY: snap === 1 ? 120 : 24 });
  return head(layersOpen ? "地図（レイヤー）" : "地図") + `<body><div class="mapapp" data-snap="${snap}">
 ${hdPC(`<a class="brand" href="#">${logo}<span>そらばん</span></a>`)}
 ${rail("map")}
 <div class="col" data-role="column"><div class="scr"><div class="note">飛行を作る</div><h1 style="font-size:1.375rem;margin-top:2px">河川敷の空撮の範囲</h1>${metrics}${okline}<div class="lsec" style="margin-top:14px"><span>頂点の一覧（座標）</span><span>点 3 を選択中</span></div>${vlist(5)}</div><div class="foot"><button class="btn primary block" type="button" data-role="primary-pc">この範囲で決定</button></div></div>
 <div class="mapview" data-role="map"><div class="svg-sp">${svgSP}</div><div class="svg-pc">${svgPC}</div>${toolRow("pc")}${layerBtn}${layersOpen ? layersPanel() : ""}</div>
 <a class="pill float-back" href="#" data-role="float-back">${ic.back}<span>戻る</span></a>
 ${toolRow("sp")}
 ${layersOpen ? "" : sheet(snap)}
 </div>
 <script>/* 見本の挿し替え：?sheet=1|2|3。外部へは通信しない */(function(){var m=location.search.match(/sheet=(\\d)/);if(m){var a=document.querySelector('.mapapp');a.setAttribute('data-snap',m[1]);}})();</script>
 </body></html>`;
};
// ※ ?sheet= を使う代わりに、3 段は別のファイルとして書き出す（撮影が確実）
const outs = {
  "today.html": todayPage,
  "flight.html": flightPage,
  "flight-returned.html": returnedPage,
  "field.html": fieldPage,
  "map.html": mapPage({ snap: 1 }),
  "map-sheet2.html": mapPage({ snap: 2 }),
  "map-sheet3.html": mapPage({ snap: 3 }),
  "map-layers.html": mapPage({ snap: 1, layers: true }),
};
for (const [f, h] of Object.entries(outs)) fs.writeFileSync(path.join(here, f), h);
console.log("書き出し:", Object.keys(outs).join(", "));
