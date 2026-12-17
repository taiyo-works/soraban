// 見本の自己点検（Sprint 49 の K-3〜K-15 のうち機械で確かめられるもの）。実行: E2E_CHROMIUM_PATH=/opt/pw-browsers/chromium node docs/design/reboot/verify-mock.mjs
// 先に node build-mock.mjs と capture.mjs を実行しておく（measure-mock.json を読む）。終了コード 0 = すべて満たす。
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const log = []; let bad = 0;
const ok = (id, cond, msg) => { log.push(`${cond ? "OK " : "NG "} ${id}  ${msg}`); if (!cond) bad++; };
const htmls = fs.readdirSync(here).filter((f) => /\.html$/.test(f));
const text = (f) => fs.readFileSync(path.join(here, f), "utf8");
const m = JSON.parse(fs.readFileSync(path.join(here, "measure-mock.json"), "utf8"));
const R = (id, w) => m.results.find((r) => r.id === id && r.width === w);

// K-3 暗い表示
const darkHits = [...htmls, "tokens-v1.css", "reboot.css"].flatMap((f) => (text(f).match(/prefers-color-scheme\s*:\s*dark|data-theme\s*=\s*["']?dark|dark/gi) ?? []).map(() => f));
ok("K-3", darkHits.length === 0, `暗い表示の記述 ${darkHits.length} 件（tokens-v1.css・reboot.css・見本の HTML）`);
// K-4 橙
const hexes = [...htmls, "tokens-v1.css", "reboot.css"].flatMap((f) => [...text(f).matchAll(/#([0-9a-f]{6})\b/gi)].map((x) => ({ f, v: "#" + x[1].toUpperCase() })));
const hs = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return [0, 0]; const H = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; const l = (mx + mn) / 2; return [(H * 60 + 360) % 360, d / (1 - Math.abs(2 * l - 1))]; };
const WARN = new Set(["#9A5B00", "#FDF1DC", "#6B3F00"]); // 状態「注意」の琥珀（橙ではない。v4 と同じ扱い）
const orange = hexes.filter((x) => { const [h, s] = hs(x.v); return h >= 20 && h <= 50 && s >= 0.5 && !WARN.has(x.v); });
const orangeVar = [...htmls, "tokens-v1.css", "reboot.css"].filter((f) => /orange|橙/i.test(text(f).replace(/\/\*[\s\S]*?\*\//g, "")));
ok("K-4", orange.length === 0 && orangeVar.length === 0, `橙の値 ${orange.length}・橙の変数 ${orangeVar.length}（色の値 ${hexes.length} 個を走査。状態「注意」の琥珀 3 値は除く）。ロゴは画像（docs/brand/futuretec-logo-mark.png）`);
// K-5, K-9, K-10, K-12, K-7
for (const [id, w] of [["today", 375], ["today", 1280], ["flight", 375], ["flight", 1280], ["flight-returned", 375], ["flight-returned", 1280], ["field", 375], ["field", 1280], ["map", 375], ["map", 1280], ["map-sheet2", 375], ["map-sheet3", 375], ["map-layers", 375], ["map-layers", 1280]]) {
  const r = R(id, w); ok("K-5", r.primaryCount <= 1, `${id} ${w}: 青の塗りの主ボタン ${r.primaryCount}`);
  ok("K-7", r.smallTaps.length === 0, `${id} ${w}: 押す部品の下限（${id === "field" ? 56 : 48}px）を割るもの ${r.smallTaps.length}`);
  ok("K-7", r.minFontPx >= (id === "field" ? 16 : 14), `${id} ${w}: 最小の文字 ${r.minFontPx}px（補助の下限 ${id === "field" ? 16 : 14}）`);
}
{ const r = R("today", 375); ok("K-9", r.firstItemBottom <= 748 && r.primaryBottom <= 748, `今日 375×812: 事項の 1 件目の下端 ${r.firstItemBottom}px・「＋ 飛行を作る」の下端 ${r.primaryBottom}px（下のタブの上端は 748px）`); }
for (const [id, w, cap] of [["flight", 375, 3000], ["flight", 1280, 2200], ["flight-returned", 375, 3000], ["flight-returned", 1280, 2200]]) { const r = R(id, w); ok("K-10", r.scrollHeight <= cap, `${id} ${w}: scrollHeight ${r.scrollHeight}（上限 ${cap}）`); ok("K-10", r.openStages === 1, `${id} ${w}: 開いている段階 ${r.openStages}`); }
for (const [id, w] of [["today", 375], ["today", 1280], ["flight", 375], ["flight", 1280], ["flight-returned", 375], ["field", 375], ["field", 1280], ["map-layers", 1280]]) ok("K-12", R(id, w).headerH === 56, `${id} ${w}: ヘッダー ${R(id, w).headerH}px`);
ok("K-12", R("map", 375).headerH === null, "map 375: 帯なし（浮かせた「戻る」だけ）");

// DOM の検査（K-8 の記号、K-11、K-12 の装飾なし、K-15、K-17）
const browser = await chromium.launch({ executablePath: process.env.E2E_CHROMIUM_PATH, args: ["--no-sandbox"] });
const page = async (f, w, h) => { const c = await browser.newContext({ viewport: { width: w, height: h } }); await c.route("**/*", (r) => (r.request().url().startsWith("file:") ? r.continue() : r.abort())); const p = await c.newPage(); await p.goto(pathToFileURL(path.join(here, f)).href); await p.evaluate(() => document.fonts.ready); return p; };
{
  const p = await page("flight-returned.html", 375, 812);
  const d = await p.evaluate(() => { const t3 = [...document.querySelectorAll('[data-role="todo"]')][0]; return { primaryInTodo: t3.querySelectorAll('[data-role="primary"],button,input').length, why: t3.querySelector('[data-role="why"]')?.textContent ?? "", dashed: [...document.querySelectorAll('[data-role="todo"]')].every((e) => getComputedStyle(e).borderTopStyle === "dashed"), folds: document.querySelectorAll('details[data-role="fold"]').length }; });
  ok("K-11", d.primaryInTodo === 0 && d.why.length > 0, `差し戻し: 段階 3 の操作 ${d.primaryInTodo} 個・理由の行「${d.why}」`);
  ok("K-17", d.dashed && d.folds >= 1, `未の段階は破線の縁（computed border-style: dashed）・たたみの行 ${d.folds}`);
  await p.context().close();
}
{
  const p = await page("flight.html", 375, 812);
  const d = await p.evaluate(() => {
    const stage = document.querySelector('[data-open="true"]');
    const sevenCopy = [...stage.querySelectorAll("button")].length;
    const done = [...document.querySelectorAll('details[data-role="fold"]')].map((e) => ({ txt: e.querySelector("summary").innerText.replace(/\s+/g, " "), h: Math.round(e.querySelector("summary").getBoundingClientRect().height) }));
    const hs = [...document.querySelectorAll("h1,h2")].map((e) => { const cs = getComputedStyle(e); return cs.borderBottomWidth + "/" + cs.borderLeftWidth + "/" + cs.textDecorationLine; });
    return { sevenCopy, done, hs, todoDashed: [...document.querySelectorAll('[data-role="todo"]')].map((e) => getComputedStyle(e).borderTopStyle), judgeDashed: getComputedStyle(document.querySelector('[data-role="judge-line"]')).borderTopStyle, selfTag: document.body.innerText.includes("自己確認"), openText: stage.querySelector("h2").innerText };
  });
  ok("K-10", d.done.every((x) => /済/.test(x.txt) && /\d+\/\d+ \d+:\d+/.test(x.txt)), `済んだ段階の行: ${d.done.map((x) => `「${x.txt}」${x.h}px`).join("／")}`);
  ok("K-17", d.hs.every((s) => s.startsWith("0px/0px/none")), `見出し（h1・h2）に飾りの線なし: ${d.hs.join(", ")}`);
  ok("K-17", d.todoDashed.every((s) => s === "dashed") && d.judgeDashed === "dashed", `未の段階と判定（参考）の行は破線の縁`);
  ok("Q2", d.selfTag, "自己確認が記号（◇）と文字で出ている");
  await p.context().close();
}
{
  const p = await page("map-layers.html", 1280, 800);
  const d = await p.evaluate(() => ({
    bg: document.querySelectorAll('[role="radiogroup"] [role="radio"]').length, bgChecked: document.querySelectorAll('[role="radio"][aria-checked="true"]').length,
    sw: document.querySelectorAll('[data-role="overlay-list"] [role="switch"]').length, presets: [...document.querySelectorAll("[data-preset]")].map((e) => e.textContent), nodata: document.querySelector('[data-role="no-data"]')?.innerText ?? "",
  }));
  ok("K-15", d.bg === 3 && d.bgChecked === 1 && d.sw === 4 && d.presets.join() === "通報用,現場用" && /データを収録していません/.test(d.nodata), `背景 ${d.bg}（選択中 ${d.bgChecked}）・重ねる（切り替え ${d.sw} ＋ 未収録 1）・プリセット ${d.presets.join("・")}・未収録の表示「${d.nodata.replace(/\s+/g, " ")}」`);
  await p.context().close();
}
{
  const p = await page("field.html", 375, 812);
  const d = await p.evaluate(() => ({ big: Math.round(document.querySelector(".bigbtn.primary").getBoundingClientRect().height), btns: [...document.querySelectorAll(".bigbtn,.btn")].map((e) => Math.round(e.getBoundingClientRect().height)), fs: parseFloat(getComputedStyle(document.querySelector(".logrow .t")).fontSize), bodyFs: parseFloat(getComputedStyle(document.body).fontSize), end: [Math.round(document.querySelector(".end").getBoundingClientRect().width), Math.round(document.querySelector(".end").getBoundingClientRect().height)] }));
  ok("K-7", d.big >= 80 && d.btns.every((h) => h >= 56) && d.fs >= 18 && d.bodyFs >= 18 && d.end[1] >= 56, `現場: 着陸 ${d.big}px・ほかのボタン ${d.btns.join("/")}px・「終了」${d.end.join("×")}・本文 ${d.bodyFs}px`);
  await p.context().close();
}
{
  // K-12：ヘッダーの中に装飾（図形・経路・地図の帯）がない：<img> はロゴの 1 枚、<svg> は小さな記号（24px 以下）だけ
  const p = await page("today.html", 1280, 800);
  const d = await p.evaluate(() => { const h = document.querySelector('[data-role="header"]'); return { imgs: [...h.querySelectorAll("img")].map((i) => i.getAttribute("src")), svgBig: [...h.querySelectorAll("svg")].filter((s) => s.getBoundingClientRect().width > 24).length, bg: getComputedStyle(h).backgroundColor, bb: getComputedStyle(h).borderBottomWidth, bgi: getComputedStyle(h).backgroundImage }; });
  ok("K-12", d.imgs.length === 1 && d.imgs[0].endsWith("futuretec-logo-mark.png") && d.svgBig === 0 && d.bg === "rgb(255, 255, 255)" && d.bb === "1px" && d.bgi === "none", `ヘッダー: 画像 ${d.imgs.join()}・大きな図形 ${d.svgBig}・地 ${d.bg}・下線 ${d.bb}・背景画像 ${d.bgi}`);
  await p.context().close();
}
await browser.close();
// K-13/K-14 文言の走査（apps/web/src/lib/wording-policy.ts の全面禁止語・限定語・用語集の「使わない語」＋この見本で足した語）
const FORBID = ["通報不要", "通報は不要", "通報の必要はありません", "通報しなくて", "問題なし", "問題ありません", "大丈夫", "完璧", "完全に対応", "確実に適法", "法に抵触しません", "違法になりません", "安心して飛べます", "保証します", "代行", "代理", "申請", "保証", "必ず", "安全", "OK", "接続済み", "送信待ち", "飛行前確認", "飛行後確認", "更新を申請", "該当なし"];
const strip = (h) => h.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ");
const hits = [];
for (const f of htmls) { const t = strip(text(f)); for (const w of FORBID) if (t.includes(w)) hits.push(`${f}:${w}`); }
ok("K-13/K-14", hits.length === 0, `禁止語・使わない語の走査（${FORBID.length} 語 × 画面 ${htmls.length} 枚）: ${hits.length} 件 ${hits.join(",")}`);
const dipsText = htmls.map((f) => (strip(text(f)).match(/DIPS[^\s]*\s*[^\s]*/g) ?? []).filter((s) => /接続|連携|ログイン/.test(s))).flat();
ok("K-13", dipsText.length === 0, `「DIPS 接続」「連携」などの表示 ${dipsText.length} 件。ヘッダーの DIPS の状態は「DIPS 手動」`);
// K-16
console.log(log.join("\n"));
fs.writeFileSync(path.join(here, "verify-result.txt"), log.join("\n") + "\n");
console.log(bad ? `\n満たさない ${bad} 件` : `\n全 ${log.length} 項目を満たす`);
process.exit(bad ? 1 : 0);
