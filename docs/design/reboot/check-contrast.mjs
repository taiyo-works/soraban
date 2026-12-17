// 実行: node docs/design/reboot/check-contrast.mjs [--md] [トークンの CSS のパス]
// V1 のトークン案（tokens-v1.css）を、通常・現場の 2 通りで検査する（暗い表示は無い）。満たさない組があれば終了コード 1。
// 測り方は docs/design/tokens-v2/check-contrast-v2.mjs と同じ（WCAG の相対輝度の比。var(--…) は解決して読む）。要件は docs/design/usability-standard.md §2：
//   文字 4.5:1（現場 7:1）、補助の文字 4.5:1（現場 7:1）、文字以外（縁・印・フォーカスの輪）3:1（現場 4.5:1）。
// 追加の検査: 暗い表示の値が無いこと（K-3）／橙の変数・橙系の値が無いこと（K-4。状態「注意」の琥珀だけ別）／レイヤーの色が UI の青から色相 30° 以上離れていること（K-6）／寸法の下限。
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const fileArg = process.argv.slice(2).find((a) => !a.startsWith("--"));
const TOKENS = fileArg ? path.resolve(fileArg) : path.join(here, "tokens-v1.css");
const raw = fs.readFileSync(TOKENS, "utf8");
const css = raw.replace(/\/\*[\s\S]*?\*\//g, "");

const decls = (body) => { const d = {}; for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) d[m[1]] = m[2].trim(); return d; };
const block = (sel) => { const i = css.indexOf(sel + " {"); if (i < 0) throw new Error("セレクタが見つからない: " + sel); const o = css.indexOf("{", i); let dep = 1, j = o + 1; while (dep) { if (css[j] === "{") dep++; else if (css[j] === "}") dep--; j++; } return decls(css.slice(o + 1, j - 1)); };
const ROOT = block(":root");
const FIELD = block(':root[data-mode="field"]');
const MODES = [["通常", ROOT], ["現場", { ...ROOT, ...FIELD }]];

const hex = (s) => { const m = /^#([0-9a-f]{6})$/i.exec(s); if (!m) throw new Error("6 桁の HEX ではない: " + s); return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)); };
const lum = (h) => { const [r, g, b] = hex(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const hueSat = (h) => { const [r, g, b] = hex(h).map((v) => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return [0, 0]; const H = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; const l = (mx + mn) / 2; return [(H * 60 + 360) % 360, d / (1 - Math.abs(2 * l - 1))]; };
const hueDiff = (a, b) => { const d = Math.abs(hueSat(a)[0] - hueSat(b)[0]); return Math.min(d, 360 - d); };

const GROUNDS = ["base", "surface", "sunken"];
const pairs = [];
// [区分, 名前, 前景, 背景, 通常の要, 現場の要]
const P = (g, n, fg, bg, nr, fr) => pairs.push({ g, n, fg, bg, nr, fr });
for (const bg of GROUNDS) P("文字", `本文（墨）/ ${bg}`, "ink", bg, 4.5, 7);
for (const bg of GROUNDS) P("文字", `第二の文字 / ${bg}`, "ink-2", bg, 4.5, 7);
for (const bg of GROUNDS) P("文字", `補助の文字・注釈 / ${bg}`, "ink-3", bg, 4.5, 7);
for (const bg of GROUNDS) P("文字", `プレースホルダー / ${bg}`, "ph", bg, 4.5, 7);
P("青", "主ボタンの面の上の白い文字", "on-primary", "primary", 4.5, 7);
P("青", "主ボタンの押下の面の上の白い文字", "on-primary", "primary-press", 4.5, 7);
for (const bg of ["base", "surface", "sunken"]) P("青", `青の文字（リンク）/ ${bg}`, "primary", bg, 4.5, 7);
for (const bg of GROUNDS) P("青", `青の面・線 / ${bg}（境界）`, "primary", bg, 3, 4.5);
P("青", "選択中の面（薄い青）の上の本文", "ink", "primary-soft", 4.5, 7);
P("青", "選択中の面の上の第二の文字", "ink-2", "primary-soft", 4.5, 7);
P("青", "選択中の印（青）/ 薄い青の面", "primary", "primary-soft", 3, 4.5);
for (const bg of GROUNDS) P("青", `フォーカスの輪 / ${bg}`, "focus", bg, 3, 4.5);
P("青", "フォーカスの輪 / 薄い青の面", "focus", "primary-soft", 3, 4.5);
for (const bg of GROUNDS) P("押せる部品", `縁（副ボタン・入力欄・チェック枠）/ ${bg}`, "edge", bg, 3, 4.5);
P("押せる部品", "選択中の面の縁", "edge", "primary-soft", 3, 4.5);
P("押せる部品", "副ボタンの面の上の本文", "ink", "control", 4.5, 7);
P("押せる部品", "入力欄の面の上の本文", "ink", "field", 4.5, 7);
P("押せる部品", "入力欄の面の上のプレースホルダー", "ph", "field", 4.5, 7);
P("押せる部品", "強調の面の上の本文", "ink", "mark-bg", 4.5, 7);
P("押せる部品", "ホバー面の上の本文", "ink", "hover", 4.5, 7);
const ST = { safe: "済（緑）", warn: "要対応（黄）", danger: "異常（赤）", info: "情報・未送信（灰）" };
for (const k of Object.keys(ST)) {
  P("状態", `${ST[k]}：文字 / 面`, `st-${k}-text`, `st-${k}-face`, 7, 7);
  P("状態", `${ST[k]}：印 / 面`, `st-${k}-mark`, `st-${k}-face`, 3, 4.5);
  for (const bg of ["base", "sunken"]) P("状態", `${ST[k]}：印 / ${bg}`, `st-${k}-mark`, bg, 3, 4.5);
  P("状態", `${ST[k]}：文字 / base`, `st-${k}-text`, "base", 7, 7);
}
P("状態", "状態の印（白い文字）の上の面：済の印 / 白い文字", "on-primary", "st-safe-mark", 4.5, 7);
P("状態", "要対応の印 / 白い文字", "on-primary", "st-warn-mark", 4.5, 7);
P("状態", "異常の印 / 白い文字", "on-primary", "st-danger-mark", 4.5, 7);
// 地図のレイヤー：縁・印は地図の陸と白地の上で 3:1（現場でも同じ。地図は現場の主役ではない）
for (const k of ["did", "airport", "law", "urgent", "own"]) {
  P("レイヤー", `${k} の縁 / 地図の陸`, `lyr-${k}`, "map-land", 3, 3);
  P("レイヤー", `${k} の縁・印 / base`, `lyr-${k}`, "base", 3, 3);
}
P("レイヤー", "地図の水面の上の墨", "ink", "map-water", 4.5, 4.5);
P("レイヤー", "地図の陸の上の墨（地名）", "ink", "map-land", 4.5, 4.5);
// 記録のみ
P("記録のみ", "罫（区切り専用。飾り）/ base", "rule", "base", null, null);
P("記録のみ", "無効の部品の文字 / base（本文・補足には使わない）", "ink-disabled", "base", null, null);

const results = [], problems = [];
for (const [mode, t0] of MODES) {
  const t = { ...t0 };
  const rv = (v, d = 0) => { const m = /^var\((--[\w-]+)\)$/.exec(v); if (!m) return v; if (d > 5 || !t[m[1]]) throw new Error(`${mode}: ${m[1]} を解決できない`); return rv(t[m[1]], d + 1); };
  for (const k of Object.keys(t)) t[k] = rv(t[k]);
  const col = (k) => { const v = t["--sb-" + k]; if (!v) throw new Error(`${mode}: --sb-${k} がない`); return v; };
  const field = mode === "現場";
  for (const p of pairs) { const r = ratio(col(p.fg), col(p.bg)); const need = field ? p.fr : p.nr; results.push({ ...p, mode, ratio: r, need, ok: need == null || r >= need - 1e-9 }); }
  const px = (k) => { const v = String(t["--sb-" + k]).trim(); return /rem$/.test(v) ? parseFloat(v) * 16 : parseFloat(v); };
  const chk = (n, ok, msg) => { if (!ok) problems.push(`${mode}: ${n} ${msg}`); };
  chk("--sb-hit-min", px("hit-min") >= (field ? 56 : 48), `${px("hit-min")}px が下限未満`);
  chk("--sb-hit", px("hit") >= (field ? 56 : 48), `${px("hit")}px が下限未満`);
  chk("--sb-hit-primary", px("hit-primary") >= (field ? 64 : 56), `${px("hit-primary")}px が下限未満`);
  chk("--sb-hit-row", px("hit-row") >= (field ? 64 : 48), `${px("hit-row")}px が下限未満`);
  chk("--sb-fs-body", px("fs-body") >= (field ? 18 : 16), `${px("fs-body")}px が下限未満`);
  chk("--sb-fs-note", px("fs-note") >= (field ? 16 : 14), `${px("fs-note")}px が下限未満`);
  chk("--sb-header-h", px("header-h") === 56, "ヘッダーは 56px");
  chk("--sb-shadow", t["--sb-shadow"] === "none" && t["--sb-shadow-float"] === "none", "V1 は影なし");
  if (field) chk("--sb-dur", px("dur") === 0, "現場は動き 0");
  // K-6：レイヤーの色相。UI の青（primary、現場の primary も）から 30° 以上
  for (const k of ["did", "airport", "law", "urgent", "own"]) {
    const c = t["--sb-lyr-" + k];
    if (hueSat(c)[1] >= 0.1) for (const b of [ROOT["--sb-primary"], FIELD["--sb-primary"]]) { const d = hueDiff(c, b); chk(`--sb-lyr-${k}`, d >= 30, `色相差 ${d.toFixed(0)}° が UI の青 ${b} に近い`); }
  }
}
// K-3：暗い表示が無い
if (/prefers-color-scheme\s*:\s*dark/.test(css) || /data-theme\s*=\s*["']?dark/.test(css) || /dark/i.test(css)) problems.push("暗い表示の記述（dark）が残っている");
// K-4：橙。変数名に orange が無い／橙系の色相（20〜50°・彩度 0.5 以上）が無い（状態「注意」の琥珀 st-warn だけ別）
for (const k of Object.keys(ROOT)) if (/orange|橙/i.test(k)) problems.push("橙の変数: " + k);
for (const [k, v] of [...Object.entries(ROOT), ...Object.entries(FIELD)]) {
  if (!/^#[0-9a-f]{6}$/i.test(v) || /^--sb-st-warn/.test(k)) continue;
  const [h, s] = hueSat(v); if (h >= 20 && h <= 50 && s >= 0.5) problems.push(`橙系の色: ${k} ${v}`);
}
// 暗い背景の組：地・面・くぼみ・地図の背景がすべて明るい（相対輝度 0.8 以上）
for (const g of ["base", "surface", "sunken", "map-land", "map-water", "map-block"]) if (lum(ROOT["--sb-" + g]) < 0.7) problems.push(`暗い背景: --sb-${g}`);

const fails = results.filter((r) => !r.ok);
const f2 = (n) => n.toFixed(2);
if (process.argv.includes("--md")) {
  const rows = ["| 区分 | 組 | 要（通常／現場） | 通常 | 現場 |", "|---|---|---|---|---|"];
  for (const p of pairs) {
    const c = MODES.map(([m]) => { const r = results.find((x) => x.n === p.n && x.g === p.g && x.mode === m); return f2(r.ratio) + (r.ok ? "" : " ×"); });
    rows.push(`| ${p.g} | ${p.n} | ${p.nr ?? "—"}／${p.fr ?? "—"} | ${c.join(" | ")} |`);
  }
  console.log(rows.join("\n"));
} else {
  for (const r of fails) console.log(`NG  ${r.mode}  ${r.g}  ${r.n}  ${f2(r.ratio)} < ${r.need}  (--sb-${r.fg} / --sb-${r.bg})`);
  for (const [m] of MODES) {
    const xs = results.filter((r) => r.need && r.mode === m);
    const w = xs.reduce((a, b) => (b.ratio / b.need < a.ratio / a.need ? b : a));
    console.log(`最小余裕（${m}）: ${f2(w.ratio)}（要 ${w.need}）${w.g} ${w.n}`);
  }
  const hues = ["did", "airport", "law", "urgent", "own"].map((k) => { const c = ROOT["--sb-lyr-" + k]; return hueSat(c)[1] < 0.1 ? `${k} 無彩色` : `${k} ${hueSat(c)[0].toFixed(0)}°（青との差 ${hueDiff(c, ROOT["--sb-primary"]).toFixed(0)}°）`; });
  console.log("レイヤーの色相: " + hues.join("、"));
}
for (const p of problems) console.log("NG  " + p);
console.log(`組 ${pairs.length}（通常・現場の 2 通り）= 計 ${results.length} 件と、寸法・暗い表示・橙・レイヤーの色相を検査。満たさない: ${fails.length + problems.length}`);
process.exit(fails.length + problems.length ? 1 : 0);
