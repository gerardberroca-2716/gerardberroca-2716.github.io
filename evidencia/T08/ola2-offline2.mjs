import { chromium } from "@playwright/test";
const BASE = "http://127.0.0.1:3100";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
const errs = [];
page.on("pageerror", (e) => errs.push(String(e.message).slice(0, 120)));
await page.goto(BASE + "/mapa/", { waitUntil: "load" });
await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 60000 });
const sw = await page.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), 12000))]));
await page.waitForTimeout(1500);
// búsqueda ONLINE (cachea busqueda.json + shop.json)
await page.locator("#buscador-mapa").fill("cajero");
await page.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
await page.locator(".buscador-resultados li button").first().click();
await page.waitForSelector(".ficha h2", { timeout: 15000 });
await page.getByRole("button", { name: /volver a la lista/i }).click();
await page.waitForSelector(".kind-fila", { timeout: 15000 });
await page.waitForTimeout(1200);
const keys = await page.evaluate(async () => { const o = {}; for (const k of await caches.keys()) o[k] = (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname); return o; });
const all = Object.values(keys).flat();
await ctx.setOffline(true);
await page.reload({ waitUntil: "load", timeout: 30000 }).catch((e) => errs.push("reload:" + e.message.slice(0, 80)));
await page.waitForTimeout(1500);
await page.locator("#buscador-mapa").fill("cajero");
let res = { ok: false };
try {
  await page.waitForSelector(".buscador-resultados li button", { timeout: 8000 });
  res = { ok: true, n: await page.locator(".buscador-resultados li").count() };
  await page.locator(".buscador-resultados li button").first().click();
  await page.waitForSelector(".ficha h2", { timeout: 8000 });
  res.ficha = (await page.locator(".ficha h2").innerText()).trim();
  res.figura = await page.locator(".ficha figure").count();
  res.imgNatural = await page.evaluate(() => document.querySelector("img.ficha-imagen")?.naturalWidth ?? null);
} catch (e) {
  res.error = String(e.message).split(/\n/)[0].slice(0, 120);
}
console.log(JSON.stringify({ swReady: sw, cacheIncluye: { busqueda: all.includes("/datos/busqueda.json"), shop: all.includes("/datos/puntos/shop.json"), indice: all.includes("/datos/indice.json") }, totalCache: all.length, offlineTrasBuscarOnline: res, pageerrors: errs }));
await ctx.setOffline(false);
await b.close();
