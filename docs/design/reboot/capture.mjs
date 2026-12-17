// 見本の撮影と実測（Sprint 49 G）。実行: E2E_CHROMIUM_PATH=/opt/pw-browsers/chromium node docs/design/reboot/capture.mjs
// file:// で見本を開き（外部通信なし）、375×812 と 1280×800 の PNG を書き、measure-mock.json に実測を書く。
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const pages = [
  ["today", "today.html"], ["flight", "flight.html"], ["flight-returned", "flight-returned.html"], ["field", "field.html"],
  ["map", "map.html"], ["map-sheet2", "map-sheet2.html"], ["map-sheet3", "map-sheet3.html"], ["map-layers", "map-layers.html"],
];
const sizes = [[375, 812, "375"], [1280, 800, "1280"]];
const browser = await chromium.launch({ executablePath: process.env.E2E_CHROMIUM_PATH, args: (process.env.E2E_CHROMIUM_ARGS ?? "--no-sandbox").split(" ").filter(Boolean) });
const external = [];
const out = [];
for (const [w, h, tag] of sizes) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: "ja-JP" });
  await ctx.route("**/*", (r) => { const u = r.request().url(); if (!u.startsWith("file:") && !u.startsWith("data:")) { external.push(u); return r.abort(); } return r.continue(); });
  for (const [id, file] of pages) {
    const page = await ctx.newPage();
    await page.goto(pathToFileURL(path.join(here, file)).href);
    await page.evaluate(() => document.fonts.ready);
    const m = await page.evaluate(() => {
      const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none"; };
      const q = (s) => [...document.querySelectorAll(s)].filter(vis);
      const field = document.documentElement.dataset.mode === "field";
      const hd = q('[data-role="header"]')[0];
      const prim = q('[data-role="primary"],[data-role="primary-pc"]');
      // 押す部品：a・button・summary・input・[role=switch]・[role=radio]。入力欄を含む。本文の中の文字リンクだけ別
      const taps = q("a, button, summary, input, [role=switch], [role=radio]").map((el) => { const r = el.getBoundingClientRect(); return { t: (el.innerText || el.getAttribute("aria-label") || el.id || el.tagName).trim().slice(0, 24), role: el.getAttribute("data-role") || "", w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, y: Math.round(r.top) }; });
      const need = field ? 56 : 48;
      const smallTaps = taps.filter((x) => x.h < need - 0.01 || x.w < need - 0.01).filter((x) => !(x.w >= 48 && x.h >= 48));
      // 文字の大きさ：文字を直接持つ要素の最小 font-size
      let minFs = 99, minEl = "";
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = walker.nextNode()); ) { if (!n.textContent.trim()) continue; const el = n.parentElement; if (!vis(el) || el.closest("svg") || el.closest("script")) continue; const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < minFs) { minFs = fs; minEl = n.textContent.trim().slice(0, 16); } }
      const first = q('[data-role="item"]')[0]; const prim0 = prim[0];
      return {
        scrollHeight: document.documentElement.scrollHeight, headerH: hd ? Math.round(hd.getBoundingClientRect().height * 100) / 100 : null,
        primaryCount: prim.length, minFontPx: minFs, minFontText: minEl, smallTaps,
        firstItemBottom: first ? Math.round(first.getBoundingClientRect().bottom) : null, primaryBottom: prim0 ? Math.round(prim0.getBoundingClientRect().bottom) : null,
        openStages: q('[data-open="true"]').length, hScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    });
    await page.screenshot({ path: path.join(here, `${id}-${tag}.png`), fullPage: false });
    if (id.startsWith("flight")) { await page.addStyleTag({ content: ".tabbar{position:static !important}" }); await page.screenshot({ path: path.join(here, `${id}-${tag}-full.png`), fullPage: true }); }
    out.push({ id, width: w, ...m });
    console.log(id, w, JSON.stringify({ sh: m.scrollHeight, hd: m.headerH, prim: m.primaryCount, minFs: m.minFontPx + ":" + m.minFontText, small: m.smallTaps.map((s) => `${s.t}(${s.w}x${s.h})`), item: m.firstItemBottom, pb: m.primaryBottom, open: m.openStages, hs: m.hScroll }));
    await page.close();
  }
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(here, "measure-mock.json"), JSON.stringify({ external, results: out }, null, 2));
console.log("外部への要求（中止した数）:", external.length);
