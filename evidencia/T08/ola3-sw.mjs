import { chromium } from "@playwright/test";
const BASE = "http://127.0.0.1:3100";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const p = await ctx.newPage();
const out = {};
for (const r of ["/", "/guias/", "/historia/", "/acerca/", "/mapa/"]) {
  await p.goto(BASE + r, { waitUntil: "load" });
  await p.waitForTimeout(700);
  out[r] = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, navRight: Math.round(document.querySelector(".nav")?.getBoundingClientRect().right * 10) / 10, logoW: Math.round(document.querySelector(".logo")?.getBoundingClientRect().width * 10) / 10 }));
}
console.log(JSON.stringify(out));
const d = await b.newContext({ viewport: { width: 1280, height: 800 } });
const q = await d.newPage();
await q.goto(BASE + "/", { waitUntil: "load" });
await q.waitForTimeout(600);
out.homeDesktop = await q.evaluate(() => {
  const g = (s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? { l: Math.round(r.left), r: Math.round(r.right), t: Math.round(r.top), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) } : null; };
  return { hero: g(".hero-inner"), texto: g(".hero-texto"), visual: g(".hero-visual"), h1: g(".hero h1"), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
});
console.log(JSON.stringify(out.homeDesktop));
await b.close();
