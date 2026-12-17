// 変更前の記録（Sprint 49 の I）。今の main 相当のアプリ（空の DB から起動した next start、AUTH_PROVIDER=test）を、
// 375×812 と 1280×800 で撮り、scrollHeight とヘッダーの高さを before/measure.json に書く。
// 使い方: E2E_CHROMIUM_PATH=/opt/pw-browsers/chromium node docs/design/reboot/before/capture-before.mjs http://127.0.0.1:3300
// 外部へは通信しない（地図タイルは取得できず、白地になる）。データは架空（テスト用の初期データ＋この script が作る機体・計画・飛行記録）。
import { chromium, request } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.argv[2] ?? "http://127.0.0.1:3300";
const sign = async (ctx, key) => {
  const r = await ctx.post(`${BASE}/api/test-auth/sign-in`, { data: { authUserId: key, email: `${key}@example.test`, emailVerified: true, name: key } });
  if (r.status() !== 200) throw new Error("sign-in " + r.status());
};
const api = await request.newContext({ baseURL: BASE });
await sign(api, "a-manager");
// 運航管理者（a-manager）は操縦者の行を持たないので、操縦者の ID は a-pilot から引く
const pilotApi = await request.newContext({ baseURL: BASE });
await sign(pilotApi, "a-pilot");
const me = await (await pilotApi.get("/api/ops/me")).json();
const mark = "JUREBOOT" + Date.now().toString(36).toUpperCase();
const ac = await (await api.post("/api/ops/aircraft", { data: { registrationMark: mark, modelName: "Mavic 3 Enterprise", manufacturer: "DJI", serialNumber: "SN-" + mark, typeCertified: false, initialFlightMinutes: 90 } })).json();
const planRes = await api.post("/api/ops/plans", { data: { title: "河川敷の空撮", aircraftId: ac.id, pilotId: me.pilotId, plannedStartAt: "2027-01-10T10:00", durationMinutes: 30, purpose: "空撮", placeName: "試験地点", latitude: 35.434238, longitude: 133.380508, flags: [] } });
if (planRes.status() !== 201) throw new Error("plan " + planRes.status() + (await planRes.text()));
const plan = await planRes.json();
for (const [t0, t1] of [["2027-01-04T09:00", "2027-01-04T09:12"], ["2027-01-04T11:00", "2027-01-04T11:09"], ["2027-01-03T14:00", "2027-01-03T14:15"]]) {
  const r = await api.post("/api/ops/flights", { data: { aircraftId: ac.id, pilotId: me.pilotId, purpose: "空撮", takeoffPlace: "米子市日吉津 本社", landingPlace: "米子市日吉津 本社", safetyIssue: false, takeoffAt: t0, landingAt: t1 } });
  if (r.status() !== 201) console.log("flight", r.status(), (await r.text()).slice(0, 120));
}
const screens = [
  ["ops-home", "/ops", "ホーム"],
  ["plan-main", `/ops/plans/${plan.id}`, "計画の主画面"],
  ["field", `/ops/plans/${plan.id}/field`, "現場"],
  ["journal", "/ops/journal", "日誌"],
];
const sizes = [[375, 812, "375"], [1280, 800, "1280"]];
const browser = await chromium.launch({ executablePath: process.env.E2E_CHROMIUM_PATH, args: (process.env.E2E_CHROMIUM_ARGS ?? "--no-sandbox").split(" ").filter(Boolean) });
const out = [];
for (const [w, h, tag] of sizes) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, serviceWorkers: "block", locale: "ja-JP", timezoneId: "Asia/Tokyo" });
  await sign(ctx.request, "a-manager");
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date("2027-01-05T12:00:00+09:00"));
  for (const [id, url, name] of screens) {
    await page.goto(BASE + url, { waitUntil: "load" });
    await page.waitForTimeout(1800);
    const m = await page.evaluate(() => {
      const hd = document.querySelector('[data-testid="ops-header"]');
      const r = hd ? hd.getBoundingClientRect() : null;
      return { scrollHeight: document.documentElement.scrollHeight, header: r ? Math.round(r.height * 100) / 100 : null, headerVisible: !!(r && r.width > 0 && r.height > 0) };
    });
    await page.screenshot({ path: path.join(here, `${id}-${tag}.png`), fullPage: false });
    out.push({ screen: name, id, width: w, ...m });
    console.log(name, w, JSON.stringify(m));
  }
  await ctx.close();
}
await browser.close();
fs.writeFileSync(path.join(here, "measure.json"), JSON.stringify({ base: BASE, planId: plan.id, results: out }, null, 2));
