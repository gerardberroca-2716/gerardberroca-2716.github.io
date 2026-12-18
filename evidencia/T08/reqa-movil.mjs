// REQA T08 (móvil): "Solo no encontrados" + smoke corto con el panel abierto por el asa
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://127.0.0.1:3100";
const EVID = path.resolve("evidencia/T08");
const CFG = { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const out = { ejecutado: new Date().toISOString(), solo: {}, smoke: {}, consola: { console: [], pageerror: [], http: [], failed: [] } };
const browser = await chromium.launch();
const ctx = await browser.newContext({ ...CFG, acceptDownloads: true });
const page = await ctx.newPage();
page.on("console", (m) => { if (["error", "warning"].includes(m.type())) out.consola.console.push(m.type() + " " + m.text().slice(0, 200)); });
page.on("pageerror", (e) => out.consola.pageerror.push(String(e.message).slice(0, 200)));
page.on("response", (r) => { if (r.status() >= 400) out.consola.http.push(r.status() + " " + r.url().replace(BASE, "")); });
page.on("requestfailed", (r) => out.consola.failed.push(r.url().replace(BASE, "").slice(0, 100) + " " + r.failure()?.errorText));

const abrirPanel = async () => {
  if (!(await page.evaluate(() => document.querySelector(".panel")?.classList.contains("abierto")))) {
    await page.locator(".panel-asa").tap();
    await page.waitForFunction(() => document.querySelector(".panel")?.classList.contains("abierto"), null, { timeout: 8000 });
    await page.waitForTimeout(450);
  }
};
const chipNum = async () =>
  page.evaluate(() => {
    const t = [...document.querySelectorAll(".chip")].map((c) => c.textContent || "").find((x) => /Mostrando/.test(x)) || "";
    const m = t.match(/Mostrando\s+([\d.]+)\s+puntos/);
    return { texto: t.trim(), n: m ? Number(m[1].replace(/\./g, "")) : -1 };
  });

// ---- Solo no encontrados (móvil)
{
  await page.goto(BASE + "/mapa/", { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 60000 });
  await page.waitForFunction(() => document.querySelectorAll(".cluster-icono").length > 0 && !document.body.innerText.includes("Dibujando"), null, { timeout: 60000 });
  await abrirPanel();
  await page.locator("#buscador-mapa").fill("vegan");
  await page.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
  await page.locator(".buscador-resultados li button").first().tap();
  await page.waitForSelector(".ficha h2", { timeout: 20000 });
  await page.waitForTimeout(300);
  const r = { nombre: (await page.locator(".ficha h2").innerText()).trim(), tipo: (await page.locator(".ficha-tipo").innerText()).trim(), url: new URL(page.url()).search };
  await page.locator(".ficha-acciones button").first().tap();
  await page.waitForFunction(() => /✓\s*Encontrado/.test(document.querySelectorAll(".ficha-acciones button")[0]?.textContent || ""), null, { timeout: 8000 });
  await page.getByRole("button", { name: /volver a la lista/i }).tap();
  await page.waitForSelector(".kind-fila", { timeout: 15000 });
  await page.waitForTimeout(300);
  const tipoNombre = r.tipo.replace(/^\S+\s+/, "").trim();
  const fila = page.locator(".kind-fila", { hasText: tipoNombre }).first();
  await fila.scrollIntoViewIfNeeded();
  if ((await fila.locator(".kind-solo").count()) === 0) await fila.locator(".kind-boton").tap();
  await fila.locator(".kind-solo").tap();
  await page.waitForTimeout(500);
  await page.waitForFunction(() => !(document.querySelector(".panel-cuerpo")?.textContent || "").includes("Dibujando"), null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(2200);
  r.antes = await chipNum();
  r.clAntes = await page.evaluate(() => [...document.querySelectorAll(".cluster-icono span")].map((e) => Number((e.textContent || "").replace(/\./g, "")) || 0).reduce((a, b) => a + b, 0));
  await page.screenshot({ path: path.join(EVID, "reqa-movil-solo-antes.png") });
  const cb = page.locator('label.chip:has-text("Solo no encontrados") input[type="checkbox"]');
  await cb.scrollIntoViewIfNeeded();
  await cb.check();
  let t = null;
  const t0 = Date.now();
  for (let i = 0; i < 60; i++) {
    const c = await chipNum();
    if (r.antes.n >= 0 && c.n === r.antes.n - 1) { t = Date.now() - t0; break; }
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(700);
  r.despues = await chipNum();
  r.clDespues = await page.evaluate(() => [...document.querySelectorAll(".cluster-icono span")].map((e) => Number((e.textContent || "").replace(/\./g, "")) || 0).reduce((a, b) => a + b, 0));
  r.tCambioMs = t;
  r.ok = r.despues.n === r.antes.n - 1;
  await page.screenshot({ path: path.join(EVID, "reqa-movil-solo-despues.png") });
  await cb.uncheck();
  await page.waitForTimeout(800);
  r.tras = await chipNum();
  out.solo = r;
  console.log(`SOLO movil: ok=${r.ok} (${r.nombre} / ${tipoNombre} · ${r.url}) antes=${r.antes.texto} clusters=${r.clAntes} · despues=${r.despues.texto} (${t}ms) clusters=${r.clDespues} · tras desmarcar=${r.tras.texto}`);
}

// ---- Smoke corto móvil (contexto nuevo)
{
  const c2 = await browser.newContext({ ...CFG, acceptDownloads: true });
  const p = await c2.newPage();
  const b = { console: [], pageerror: [], http: [], failed: [] };
  p.on("console", (m) => { if (["error", "warning"].includes(m.type())) b.console.push(m.type() + " " + m.text().slice(0, 200)); });
  p.on("pageerror", (e) => b.pageerror.push(String(e.message).slice(0, 200)));
  p.on("response", (r) => { if (r.status() >= 400) b.http.push(r.status() + " " + r.url().replace(BASE, "")); });
  p.on("requestfailed", (r) => b.failed.push(r.url().replace(BASE, "").slice(0, 100)));
  const paso = async (k, fn) => {
    try {
      const n = await fn();
      out.smoke[k] = "OK " + (n ?? "");
      console.log(`SMOKE movil ${k}: OK ${n ?? ""}`);
    } catch (e) {
      out.smoke[k] = "FALLA " + String(e.message).split(/\n/)[0].slice(0, 160);
      console.log(`SMOKE movil ${k}: FALLA ${String(e.message).split(/\n/)[0].slice(0, 160)}`);
    }
  };
  const abrir2 = async () => {
    if (!(await p.evaluate(() => document.querySelector(".panel")?.classList.contains("abierto")))) {
      await p.locator(".panel-asa").tap();
      await p.waitForFunction(() => document.querySelector(".panel")?.classList.contains("abierto"), null, { timeout: 8000 });
      await p.waitForTimeout(450);
    }
  };
  await paso("home", async () => { await p.goto(BASE + "/", { waitUntil: "load" }); await p.waitForSelector("h1"); return (await p.locator("h1").innerText()).slice(0, 40); });
  await paso("mapa", async () => {
    const t0 = Date.now();
    await p.getByRole("link", { name: /abrir el mapa interactivo/i }).tap();
    await p.waitForURL(/\/mapa\/$/);
    await p.waitForSelector(".leaflet-container", { timeout: 60000 });
    await p.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 60000 });
    await p.waitForFunction(() => document.querySelectorAll(".cluster-icono").length > 0 && !document.body.innerText.includes("Dibujando"), null, { timeout: 60000 });
    return `${Date.now() - t0}ms (panel colapsado: ${await p.evaluate(() => document.querySelector(".panel-asa")?.textContent?.trim())})`;
  });
  await p.screenshot({ path: path.join(EVID, "reqa-movil-smoke-mapa.png") });
  await paso("abrir-asa", async () => { await abrir2(); return p.evaluate(() => document.querySelector(".panel-asa")?.textContent?.trim()); });
  await paso("buscar", async () => {
    await p.locator("#buscador-mapa").fill("cajero");
    await p.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
    return `${await p.locator(".buscador-resultados li").count()} resultados`;
  });
  await paso("ficha", async () => {
    await p.locator(".buscador-resultados li button").first().tap();
    await p.waitForSelector(".ficha h2", { timeout: 20000 });
    return `${(await p.locator(".ficha h2").innerText()).trim()} · ${(await p.locator(".ficha-tipo").innerText()).trim().replace(/\s+/g, " ")}`;
  });
  await paso("marcar", async () => {
    await p.locator(".ficha-acciones button").first().tap();
    await p.waitForFunction(() => /✓\s*Encontrado/.test(document.querySelectorAll(".ficha-acciones button")[0]?.textContent || ""), null, { timeout: 8000 });
    return (await p.locator(".ficha-acciones button").first().innerText()).trim();
  });
  await p.screenshot({ path: path.join(EVID, "reqa-movil-smoke-ficha-marcada.png") });
  await paso("recargar-sigue-marcado", async () => {
    const t0 = Date.now();
    await p.reload({ waitUntil: "load" });
    await p.waitForSelector(".leaflet-container", { timeout: 60000 });
    await p.waitForSelector(".ficha h2", { timeout: 30000 });
    await p.waitForTimeout(400);
    const btn = (await p.locator(".ficha-acciones button").first().innerText()).trim();
    if (!/✓/.test(btn)) throw new Error(`botón tras recarga="${btn}"`);
    return `${btn} en ${Date.now() - t0}ms (${new URL(p.url()).search})`;
  });
  await p.screenshot({ path: path.join(EVID, "reqa-movil-smoke-tras-recarga.png") });
  await paso("volver-lista", async () => {
    await p.getByRole("button", { name: /volver a la lista/i }).tap();
    await p.waitForSelector(".kind-fila", { timeout: 15000 });
    return p.evaluate(() => document.querySelector(".progreso-texto")?.textContent?.trim().replace(/\s+/g, " ") || null);
  });
  await paso("mi-progreso-teclado", async () => {
    const btn = p.getByRole("button", { name: /mi progreso/i });
    await btn.focus();
    await p.keyboard.press("Enter");
    await p.waitForSelector(".modal", { timeout: 8000 });
    await p.waitForTimeout(250);
    const dentro = await p.evaluate(() => { const m = document.querySelector(".modal"); const a = document.activeElement; return { dentro: m.contains(a), el: a ? a.tagName + ":" + (a.textContent || "").trim().slice(0, 25) : null }; });
    await p.keyboard.press("Escape");
    await p.waitForSelector(".modal", { state: "detached", timeout: 8000 });
    await p.waitForTimeout(250);
    const vuelve = await p.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 30));
    out.smoke.teclado = { dentro, vuelve };
    if (!dentro.dentro) throw new Error("foco no entró: " + JSON.stringify(dentro));
    if (!/mi progreso/i.test(vuelve || "")) throw new Error("foco no volvió: " + vuelve);
    return JSON.stringify({ dentro, vuelve });
  });
  await paso("exportar-json", async () => {
    await p.getByRole("button", { name: /mi progreso/i }).tap();
    await p.waitForSelector(".modal", { timeout: 8000 });
    const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 20000 }), p.getByRole("button", { name: /exportar archivo/i }).tap()]);
    const f = path.join(EVID, "gtall6-progreso-movil-reqa.json");
    await dl.saveAs(f);
    const j = JSON.parse(fs.readFileSync(f, "utf-8"));
    const k = Object.keys(j.puntos || {});
    await p.screenshot({ path: path.join(EVID, "reqa-movil-smoke-export.png") });
    await p.keyboard.press("Escape");
    return `${dl.suggestedFilename()} app=${j.app} v=${j.version} puntos=${JSON.stringify(k)} ${JSON.stringify(j.puntos[k[0]])}`;
  });
  out.smoke.consola = b;
  await c2.close();
}
fs.writeFileSync(path.join(EVID, "reqa-movil-resultados.json"), JSON.stringify(out, null, 2));
console.log("consola:", JSON.stringify(out.consola));
await browser.close();
