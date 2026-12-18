import { chromium } from "@playwright/test";
import path from "node:path";
const BASE = "http://127.0.0.1:3100";
const EVID = path.resolve("evidencia/T08");
const CFG = { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const b = await chromium.launch();
const out = {};

// ---------- 1) Home móvil: culpable del scrollWidth 376/375
{
  const ctx = await b.newContext(CFG);
  const p = await ctx.newPage();
  await p.goto(BASE + "/", { waitUntil: "load" });
  await p.waitForSelector("h1");
  await p.waitForTimeout(400);
  out.overflowHome = await p.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const malos = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > vw + 0.5 || r.left < -0.5)) {
        const cs = getComputedStyle(el);
        malos.push({ tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 40), left: Math.round(r.left * 10) / 10, right: Math.round(r.right * 10) / 10, w: Math.round(r.width * 10) / 10, pos: cs.position, ov: cs.overflowX });
      }
    }
    return { vw, sw: document.documentElement.scrollWidth, bodySw: document.body.scrollWidth, malos: malos.slice(0, 12) };
  });
  console.log("OVERFLOW HOME MOVIL:", JSON.stringify(out.overflowHome));
  await ctx.close();
}

// ---------- 2) offline: A) sin búsqueda online previa  B) con búsqueda y ficha online previas
async function off(caso) {
  const ctx = await b.newContext(CFG);
  const p = await ctx.newPage();
  const cons = [];
  p.on("console", (m) => { if (["error", "warning"].includes(m.type())) cons.push(m.type() + ": " + m.text().slice(0, 110)); });
  p.on("pageerror", (e) => cons.push("pageerror: " + String(e.message).slice(0, 110)));
  await p.goto(BASE + "/mapa/", { waitUntil: "load" });
  await p.waitForSelector(".leaflet-container", { timeout: 60000 });
  await p.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 60000 });
  await p.waitForFunction(() => document.querySelectorAll(".cluster-icono").length > 0 && !document.body.innerText.includes("Dibujando"), null, { timeout: 60000 });
  if (caso === "B") {
    await p.locator(".panel-asa").tap();
    await p.waitForFunction(() => document.querySelector(".panel")?.classList.contains("abierto"), null, { timeout: 8000 });
    await p.locator("#buscador-mapa").fill("cajero");
    await p.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
    await p.locator(".buscador-resultados li button").first().tap();
    await p.waitForSelector(".ficha h2", { timeout: 20000 });
    await p.getByRole("button", { name: /volver a la lista/i }).tap();
    await p.waitForSelector(".kind-fila", { timeout: 15000 });
    await p.waitForTimeout(500);
  }
  const sw = await p.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), 12000))]));
  await p.waitForTimeout(2000);
  const cache = await p.evaluate(async () => { const o = {}; for (const k of await caches.keys()) { const reqs = (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname); o[k] = { n: reqs.length, busqueda: reqs.includes("/datos/busqueda.json"), shop: reqs.includes("/datos/puntos/shop.json"), tiles: reqs.filter((u) => u.startsWith("/tiles/")).length }; } return o; });
  await p.reload({ waitUntil: "load" });
  await p.waitForSelector(".leaflet-container", { timeout: 30000 });
  await p.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(1200);
  await ctx.setOffline(true);
  await p.reload({ waitUntil: "load", timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(2000);
  const r = { sw, cache };
  // abrir panel
  try { await p.locator(".panel-asa").tap(); await p.waitForFunction(() => document.querySelector(".panel")?.classList.contains("abierto"), null, { timeout: 8000 }); await p.waitForTimeout(450); } catch (e) { r.errAbrirPanel = String(e.message).slice(0, 80); }
  r.antesBuscar = await p.evaluate(() => ({ leaflet: Boolean(document.querySelector(".leaflet-container")), kinds: document.querySelectorAll(".kind-fila").length, clusters: document.querySelectorAll(".cluster-icono").length, tilesDom: document.querySelectorAll(".leaflet-tile").length, tilesOk: [...document.querySelectorAll(".leaflet-tile")].filter((t) => t.complete && t.naturalWidth > 0).length }));
  try {
    await p.locator("#buscador-mapa").fill("cajero");
    await p.waitForSelector(".buscador-resultados li button", { timeout: 8000 });
    r.resultados = await p.locator(".buscador-resultados li").count();
    await p.locator(".buscador-resultados li button").first().tap();
    try {
      await p.waitForSelector(".ficha h2", { timeout: 8000 });
      r.ficha = (await p.locator(".ficha h2").innerText()).trim();
      r.figuras = await p.locator(".ficha figure").count();
    } catch (e) {
      r.fichaError = "timeout esperando .ficha h2";
      r.aviso = await p.evaluate(() => document.querySelector(".panel-cuerpo")?.innerText?.replace(/\s+/g, " ").slice(0, 160) || null);
    }
  } catch (e) {
    r.buscarError = String(e.message).split(/\n/)[0].slice(0, 120);
    r.textoPanel = await p.evaluate(() => document.querySelector(".panel-cuerpo")?.innerText?.replace(/\s+/g, " ").slice(0, 160) || null);
  }
  await p.screenshot({ path: path.join(EVID, `ola3-offline-${caso}.png`) });
  r.consola = cons.slice(0, 6);
  await ctx.setOffline(false);
  await ctx.close();
  return r;
}
out.offlineA = await off("A");
console.log("OFFLINE A (sin búsqueda online previa):", JSON.stringify(out.offlineA));
out.offlineB = await off("B");
console.log("OFFLINE B (tras buscar+abrir ficha online):", JSON.stringify(out.offlineB));
(await import("node:fs")).writeFileSync(path.join(EVID, "ola3-offline2.json"), JSON.stringify(out, null, 2));
await b.close();
