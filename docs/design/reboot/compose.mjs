// ヘッダー 5 種の並べと、グレースケールの撮影を作る（Sprint 49 F・K-8）。capture.mjs の後に実行: E2E_CHROMIUM_PATH=/opt/pw-browsers/chromium node docs/design/reboot/compose.mjs
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const crop = (src, w, h, label, sub) => `<figure><div class="c" style="width:${w}px;height:${h}px;background:url(${src}) 0 0 / auto no-repeat;"></div><figcaption><b>${label}</b>${sub}</figcaption></figure>`;
const headers = `<!doctype html><html lang="ja"><meta charset="utf-8"><link rel="stylesheet" href="reboot.css"><style>
body{padding:24px;background:#fff} h1{font-size:1.25rem;margin-bottom:16px} figure{margin:0 0 20px} .c{border:1px solid var(--sb-rule)} figcaption{font-size:14px;margin-top:6px;color:var(--sb-ink-2)} figcaption b{margin-right:8px;color:var(--sb-ink)} .row{display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap}
</style><body><h1>ヘッダー 5 種（見本の撮影から切り出し。高さはすべて 56px、地図の全画面だけ帯なし）</h1>
${crop("today-1280.png", 1280, 56, "1 PC", "左にロゴと「そらばん」。右に DIPS の状態（手動）・未送信・アカウント。メニューは左の列 80px")}
<div class="row">
${crop("today-375.png", 375, 56, "2 スマホ・今日", "ロゴ。右に未送信・アカウント")}
${crop("flight-375.png", 375, 56, "3 スマホ・下層", "戻る・画面名。右に未送信・アカウント")}
${crop("field-375.png", 375, 56, "4 現場", "飛行名と「終了」だけ")}
${crop("map-375.png", 375, 64, "5 地図の全画面", "帯なし。「戻る」だけを浮かせる（右上はレイヤー）")}
</div></body></html>`;
fs.writeFileSync(path.join(here, "headers.html"), headers);
const gray = `<!doctype html><html lang="ja"><meta charset="utf-8"><style>body{margin:0;padding:16px;background:#fff;display:flex;gap:16px;font:14px sans-serif} img{display:block;border:1px solid #ccc;filter:grayscale(1)} figure{margin:0} figcaption{margin-top:6px}</style><body>
<figure><img src="today-375.png"><figcaption>今日（！ 要対応・× 異常・↑ 未送信）</figcaption></figure>
<figure><img src="flight-375.png"><figcaption>飛行のカード（済・未・要対応）</figcaption></figure>
<figure><img src="flight-returned-375.png"><figcaption>差し戻し</figcaption></figure>
<figure><img src="map-layers-375.png"><figcaption>レイヤー（模様・縁・未収録）</figcaption></figure></body></html>`;
fs.writeFileSync(path.join(here, "grayscale.html"), gray);
const browser = await chromium.launch({ executablePath: process.env.E2E_CHROMIUM_PATH, args: ["--no-sandbox"] });
const p1 = await browser.newPage({ viewport: { width: 1330, height: 330 } });
await p1.goto(pathToFileURL(path.join(here, "headers.html")).href); await p1.evaluate(() => document.fonts.ready);
await p1.screenshot({ path: path.join(here, "headers-sheet.png"), fullPage: true });
const p2 = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await p2.goto(pathToFileURL(path.join(here, "grayscale.html")).href);
await p2.screenshot({ path: path.join(here, "grayscale-375.png"), fullPage: true });
await browser.close();
