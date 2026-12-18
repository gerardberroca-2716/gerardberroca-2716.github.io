// OLA2 T15 — QA real ola 2 (local :3100 + público GitHub Pages) · morty@windows
// Uso: node evidencia/T08/ola2.mjs   (desde C:/HelixCore/projects/equipo/gta6)
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const LOCAL = "http://127.0.0.1:3100";
const PUB = "https://gerardberroca-2716.github.io";
const EVID = path.resolve("evidencia/T08");
const CFG = {
  escritorio: { viewport: { width: 1280, height: 800 } },
  movil: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};
const R = { ejecutado: new Date().toISOString(), local: {}, publico: {}, offline: {}, consola: {} };
const browser = await chromium.launch();

const initScripts = () => {
  window.__cls = 0;
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  } catch {}
};

async function nuevoCtx(nombre, extra = {}) {
  const ctx = await browser.newContext({ ...CFG[nombre], ...extra });
  await ctx.addInitScript(initScripts);
  return ctx;
}
function attach(page, b, tag) {
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") b.console.push({ tag, tipo: m.type(), texto: m.text().slice(0, 240) });
  });
  page.on("pageerror", (e) => b.pageerror.push({ tag, texto: String(e.message).slice(0, 240) }));
  page.on("response", (r) => {
    if (r.status() >= 400) b.http.push({ tag, status: r.status(), url: r.url().slice(0, 160) });
  });
  page.on("requestfailed", (r) => b.failed.push({ tag, url: r.url().slice(0, 140), error: r.failure()?.errorText }));
}
const nuevoBucket = () => ({ console: [], pageerror: [], http: [], failed: [] });

async function esperarMapa(page, timeout = 90000) {
  await page.waitForSelector(".leaflet-container", { timeout });
  await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout });
  await page.waitForFunction(() => document.querySelectorAll(".cluster-icono").length > 0 && !document.body.innerText.includes("Dibujando"), null, { timeout });
}
const chip = (page) =>
  page.evaluate(() => {
    const t = [...document.querySelectorAll(".chip")].map((c) => c.textContent || "").find((x) => /Mostrando/.test(x)) || "";
    return t.replace(/\s+/g, " ").trim();
  });
const chipN = async (page) => {
  const t = await chip(page);
  const m = t.match(/Mostrando\s+([\d.]+)\s+puntos/);
  return { texto: t, n: m ? Number(m[1].replace(/\./g, "")) : -1 };
};
const abrirAsa = async (page, nombre) => {
  if (nombre !== "movil") return;
  if (!(await page.evaluate(() => document.querySelector(".panel")?.classList.contains("abierto")))) {
    await page.locator(".panel-asa").tap();
    await page.waitForFunction(() => document.querySelector(".panel")?.classList.contains("abierto"), null, { timeout: 8000 });
    await page.waitForTimeout(450);
  }
};
const click = async (page, nombre, loc) => (nombre === "movil" ? loc.tap() : loc.click());

async function infoImagen(page) {
  return page.evaluate(() => {
    const fig = document.querySelector("figure.ficha-imagen-caja");
    const img = document.querySelector("img.ficha-imagen");
    const r = fig ? fig.getBoundingClientRect() : null;
    return {
      figuras: document.querySelectorAll(".ficha figure").length,
      hayFigure: Boolean(fig),
      altoCaja: r ? Math.round(r.height) : null,
      cajaTop: r ? Math.round(r.top) : null,
      cajaBottom: r ? Math.round(r.bottom) : null,
      img: img ? { src: img.getAttribute("src"), visible: img.getBoundingClientRect().height > 0, complete: img.complete, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, alt: img.alt, w: Math.round(img.getBoundingClientRect().width), h: Math.round(img.getBoundingClientRect().height), top: Math.round(img.getBoundingClientRect().top) } : null,
      cls: Math.round((window.__cls || 0) * 1000) / 1000,
      fichaTop: Math.round(document.querySelector(".ficha")?.getBoundingClientRect().top || 0),
    };
  });
}

// ======================================================= LOCAL por tamaño
async function local(nombre) {
  const b = nuevoBucket();
  const res = { imagenes: {}, reales: {}, compartir: {}, formato: {}, smoke: {}, instalar: {} };
  const ctx = await nuevoCtx(nombre, { acceptDownloads: true });
  const page = await ctx.newPage();
  attach(page, b, `${nombre}-local`);
  const shot = (n) => page.screenshot({ path: path.join(EVID, `ola2-${nombre}-${n}.png`) });

  // ---- 1d) Home: botón Instalar app
  const t0 = Date.now();
  await page.goto(LOCAL + "/", { waitUntil: "load" });
  const loadMs = Date.now() - t0;
  await page.waitForSelector("h1");
  await page.waitForTimeout(600);
  res.instalar = await page.evaluate(() => ({
    botonesInstalar: [...document.querySelectorAll("button")].filter((x) => /instalar/i.test(x.textContent || "")).length,
    textoInstalar: /instalar\s+app/i.test(document.body.innerText),
    h1: document.querySelector("h1")?.textContent?.trim(),
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  res.instalar.loadMs = loadMs;
  await shot("01-home");
  console.log(`LOCAL ${nombre} home: ${JSON.stringify(res.instalar)}`);

  // ---- 1a) Imagen en ficha
  let t = Date.now();
  await page.goto(LOCAL + "/mapa/?p=clothing-001", { waitUntil: "load" });
  await page.waitForSelector(".ficha h2", { timeout: 40000 });
  await page.waitForTimeout(150);
  const img0 = await infoImagen(page);
  let natOk = false;
  try {
    await page.waitForFunction(() => { const i = document.querySelector("img.ficha-imagen"); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 20000 });
    natOk = true;
  } catch {}
  await page.waitForTimeout(400);
  const img1 = await infoImagen(page);
  res.imagenes.clothing001 = { msHastaFicha: Date.now() - t, natOk, antes: img0, despues: img1 };
  await shot("02-imagen-clothing-001");
  console.log(`LOCAL ${nombre} img clothing-001: natOk=${natOk} ${JSON.stringify(img1)} · antes(naturalW=${img0.img?.naturalWidth}, altoCaja=${img0.altoCaja}, cls=${img0.cls})`);
  // punto con imagen (atm-001, la referencia lo daba por "sin screenshot")
  await page.goto(LOCAL + "/mapa/?p=atm-001", { waitUntil: "load" });
  await page.waitForSelector(".ficha h2", { timeout: 40000 });
  await page.waitForTimeout(1200);
  res.imagenes.atm001 = await infoImagen(page);
  console.log(`LOCAL ${nombre} img atm-001: ${JSON.stringify(res.imagenes.atm001).slice(0, 300)}`);
  // punto SIN imagen
  await page.goto(LOCAL + "/mapa/?p=gas-station-003", { waitUntil: "load" });
  await page.waitForSelector(".ficha h2", { timeout: 40000 });
  await page.waitForTimeout(500);
  res.imagenes.sinImagen = await infoImagen(page);
  res.imagenes.sinImagen.nombre = (await page.locator(".ficha h2").innerText()).trim();
  await shot("03-sin-imagen-gas-station-003");
  console.log(`LOCAL ${nombre} sin imagen (${res.imagenes.sinImagen.nombre}): figuras=${res.imagenes.sinImagen.figuras} hayFigure=${res.imagenes.sinImagen.hayFigure}`);

  // ---- 1b) Categoría reales
  await page.goto(LOCAL + "/mapa/", { waitUntil: "load" });
  await esperarMapa(page);
  await abrirAsa(page, nombre);
  const chipInicial = await chipN(page);
  const fila = page.locator(".kind-fila", { hasText: "Sitios con contraparte real" });
  await fila.scrollIntoViewIfNeeded();
  const txtFila = (await fila.innerText()).replace(/\s+/g, " ").trim();
  const tA = Date.now();
  await click(page, nombre, fila.locator(".kind-boton"));
  let chipTrasActivar = null;
  try {
    await page.waitForFunction(() => {
      const t = document.querySelector(".panel-cuerpo")?.textContent || "";
      const m = t.match(/Mostrando\s+([\d.]+)\s+puntos/);
      return m && Number(m[1].replace(/\./g, "")) === 2284 && !t.includes("Dibujando");
    }, null, { timeout: 30000 });
    chipTrasActivar = { ok: true, ms: Date.now() - tA, texto: await chip(page) };
  } catch (e) {
    chipTrasActivar = { ok: false, ms: Date.now() - tA, texto: await chip(page) };
  }
  await click(page, nombre, fila.locator(".kind-solo"));
  await page.waitForTimeout(400);
  await page.waitForFunction(() => {
    const t = document.querySelector(".panel-cuerpo")?.textContent || "";
    const m = t.match(/Mostrando\s+([\d.]+)\s+puntos/);
    return m && Number(m[1].replace(/\./g, "")) === 1019 && !t.includes("Dibujando");
  }, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1200);
  const chipSolo = await chipN(page);
  const infoReales = await page.evaluate(() => ({
    activos: [...document.querySelectorAll(".kind-fila:not(.apagado) .kind-nombre")].map((e) => e.textContent.trim()),
    clusters: document.querySelectorAll(".cluster-icono").length,
    sumaClusters: [...document.querySelectorAll(".cluster-icono span")].map((e) => Number((e.textContent || "").replace(/\./g, "")) || 0).reduce((a, b) => a + b, 0),
  }));
  await shot("04-reales-solo");
  console.log(`LOCAL ${nombre} reales: fila="${txtFila}" · chip inicial="${chipInicial.texto}" · activar=${JSON.stringify(chipTrasActivar)} · solo=${chipSolo.texto} clusters=${infoReales.clusters} suma=${infoReales.sumaClusters} activos=${JSON.stringify(infoReales.activos)}`);
  // buscar hotel y abrir un resultado de reales
  await page.locator("#buscador-mapa").fill("hotel");
  await page.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
  const lista = await page.evaluate(() => [...document.querySelectorAll(".buscador-resultados li button")].map((b) => ({ t: b.textContent.replace(/\s+/g, " ").trim(), s: b.querySelector("small")?.textContent || "" })));
  const idxReal = lista.findIndex((x) => /Sitios con contraparte real/.test(x.s));
  res.reales.busquedaHotel = { resultados: lista.length, primeros: lista.slice(0, 3), idxReal };
  if (idxReal >= 0) {
    await page.locator(".buscador-resultados li button").nth(idxReal).click();
    await page.waitForSelector(".ficha h2", { timeout: 20000 });
    await page.waitForTimeout(350);
    res.reales.ficha = await page.evaluate(() => ({
      nombre: document.querySelector(".ficha h2")?.textContent?.trim(),
      tipo: document.querySelector(".ficha-tipo")?.textContent?.trim(),
      zona: document.querySelector(".ficha-zona")?.textContent?.trim(),
      desc: document.querySelector(".ficha-desc")?.textContent?.trim(),
      url: location.pathname + location.search,
      figura: document.querySelectorAll(".ficha figure").length,
    }));
  }
  await shot("05-ficha-real");
  console.log(`LOCAL ${nombre} hotel: resultados=${lista.length} idxReal=${idxReal} · ${JSON.stringify(res.reales.ficha)}`);

  // ---- 1c) Compartir enlace
  const urlFicha = page.url();
  if (nombre === "escritorio") {
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: LOCAL }).catch(() => {});
  }
  const btnCompartir = page.getByRole("button", { name: /compartir enlace/i });
  const c0 = await page.evaluate(() => 0);
  if (nombre === "movil") await page.evaluate(() => { window.__shared = null; if (!navigator.share) Object.defineProperty(navigator, "share", { value: async (d) => { window.__shared = d; }, configurable: true }); });
  await click(page, nombre, btnCompartir);
  await page.waitForTimeout(700);
  const compartir = await page.evaluate(async () => {
    let clip = null;
    try { clip = await navigator.clipboard.readText(); } catch (e) { clip = "ERR:" + String(e.message).slice(0, 60); }
    const status = [...document.querySelectorAll('[role="status"], .aviso-ayuda')].map((e) => (e.textContent || "").trim()).filter(Boolean);
    return { clip, shared: window.__shared || null, statusVisibles: status.slice(0, 5), textoAvisoEnPagina: /Enlace copiado/.test(document.body.innerText), modalAbierto: Boolean(document.querySelector(".modal")) };
  });
  res.compartir = { urlFicha, ...compartir };
  await shot("06-compartir");
  console.log(`LOCAL ${nombre} compartir: clip=${JSON.stringify(compartir.clip)} shared=${JSON.stringify(compartir.shared)} avisoVisible=${compartir.textoAvisoEnPagina} modal=${compartir.modalAbierto} status=${JSON.stringify(compartir.statusVisibles)}`);

  // ---- 2) Formato D5 con 1 encontrado (y con el share anterior no hay progreso aún: marcamos aquí)
  await page.goto(LOCAL + "/mapa/?p=atm-001", { waitUntil: "load" });
  await page.waitForSelector(".ficha h2", { timeout: 40000 });
  await page.waitForTimeout(300);
  if (!/✓/.test(await page.locator(".ficha-acciones button").first().innerText())) await click(page, nombre, page.locator(".ficha-acciones button").first());
  await page.waitForFunction(() => /✓\s*Encontrado/.test(document.querySelectorAll(".ficha-acciones button")[0]?.textContent || ""), null, { timeout: 8000 }).catch(() => {});
  await click(page, nombre, page.getByRole("button", { name: /volver a la lista/i }));
  await page.waitForSelector(".kind-fila", { timeout: 15000 });
  await page.waitForTimeout(400);
  const progreso = await page.evaluate(() => document.querySelector(".progreso-texto")?.textContent?.trim().replace(/\s+/g, " ") || null);
  const chipFmt = await chip(page);
  let asaTxt = await page.evaluate(() => document.querySelector(".panel-asa")?.textContent?.trim() || null);
  if (nombre === "movil") {
    await page.locator(".panel-asa").tap();
    await page.waitForFunction(() => !document.querySelector(".panel")?.classList.contains("abierto"), null, { timeout: 8000 });
    await page.waitForTimeout(450);
    asaTxt = await page.evaluate(() => document.querySelector(".panel-asa")?.textContent?.trim() || null);
  }
  res.formato = { progreso, chip: chipFmt, asa: asaTxt };
  await shot("07-formato-1-encontrado");
  console.log(`LOCAL ${nombre} formato: asa="${asaTxt}" · progreso="${progreso}" · chip="${chipFmt}"`);

  // ---- 3) Regresión smoke (contexto nuevo)
  const ctx2 = await nuevoCtx(nombre, { acceptDownloads: true });
  const p = await ctx2.newPage();
  attach(p, b, `${nombre}-smoke`);
  const pasos = {};
  const paso = async (k, fn) => {
    try { pasos[k] = "OK " + ((await fn()) ?? ""); } catch (e) { pasos[k] = "FALLA " + String(e.message).split(/\n/)[0].slice(0, 200); }
    console.log(`SMOKE ${nombre} ${k}: ${pasos[k]}`);
  };
  await paso("home", async () => { await p.goto(LOCAL + "/", { waitUntil: "load" }); await p.waitForSelector("h1"); return (await p.locator("h1").innerText()).slice(0, 35); });
  await paso("mapa", async () => { const t0 = Date.now(); await click(p, nombre, p.getByRole("link", { name: /abrir el mapa interactivo/i })); await p.waitForURL(/\/mapa\/$/); await esperarMapa(p); return `${Date.now() - t0}ms`; });
  await paso("abrir-asa", async () => { await abrirAsa(p, nombre); return nombre === "movil" ? await p.evaluate(() => document.querySelector(".panel-asa")?.textContent?.trim()) : "n/a"; });
  await paso("buscar-cajero", async () => { await p.locator("#buscador-mapa").fill("cajero"); await p.waitForSelector(".buscador-resultados li button", { timeout: 15000 }); return `${await p.locator(".buscador-resultados li").count()} res`; });
  await paso("ficha", async () => { await click(p, nombre, p.locator(".buscador-resultados li button").first()); await p.waitForSelector(".ficha h2", { timeout: 20000 }); await p.waitForTimeout(300); return `${(await p.locator(".ficha h2").innerText()).trim()} · ${(await p.locator(".ficha-tipo").innerText()).trim().replace(/\s+/g, " ")}`; });
  await paso("marcar", async () => { await click(p, nombre, p.locator(".ficha-acciones button").first()); await p.waitForFunction(() => /✓\s*Encontrado/.test(document.querySelectorAll(".ficha-acciones button")[0]?.textContent || ""), null, { timeout: 8000 }); return (await p.locator(".ficha-acciones button").first().innerText()).trim(); });
  await paso("recargar-sigue", async () => { const t0 = Date.now(); await p.reload({ waitUntil: "load" }); await p.waitForSelector(".ficha h2", { timeout: 40000 }); await p.waitForTimeout(400); const btn = (await p.locator(".ficha-acciones button").first().innerText()).trim(); if (!/✓/.test(btn)) throw new Error("botón=" + btn); return `${btn} ${Date.now() - t0}ms`; });
  await paso("exportar", async () => {
    await click(p, nombre, p.getByRole("button", { name: /volver a la lista/i }));
    await p.waitForSelector(".kind-fila", { timeout: 15000 });
    await click(p, nombre, p.getByRole("button", { name: /mi progreso/i }));
    await p.waitForSelector(".modal", { timeout: 8000 });
    const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 20000 }), click(p, nombre, p.getByRole("button", { name: /exportar archivo/i }))]);
    const f = path.join(EVID, `gtall6-progreso-${nombre}-ola2.json`);
    await dl.saveAs(f);
    const j = JSON.parse(fs.readFileSync(f, "utf-8"));
    const k = Object.keys(j.puntos || {});
    return `${dl.suggestedFilename()} app=${j.app} v=${j.version} puntos=${JSON.stringify(k)} ${JSON.stringify(j.puntos[k[0]])}`;
  });
  await p.screenshot({ path: path.join(EVID, `ola2-${nombre}-08-smoke-export.png`) });
  res.smoke = pasos;
  R.local[nombre] = res;
  R.consola[`local-${nombre}`] = b;
  await ctx2.close();
  await ctx.close();
  console.log(`LOCAL ${nombre} consola: ${JSON.stringify({ c: b.console.length, pe: b.pageerror, http: b.http, failed: b.failed })}`);
}

// ======================================================= PÚBLICO
async function publico(nombre) {
  const b = nuevoBucket();
  const ctx = await nuevoCtx(nombre);
  const page = await ctx.newPage();
  attach(page, b, `publico-${nombre}`);
  const res = {};
  const t0 = Date.now();
  await page.goto(PUB + "/", { waitUntil: "load", timeout: 60000 });
  res.homeMs = Date.now() - t0;
  await page.waitForSelector("h1");
  await page.waitForTimeout(500);
  res.home = await page.evaluate(() => ({
    h1: document.querySelector("h1")?.textContent?.trim().slice(0, 60),
    botonesInstalar: [...document.querySelectorAll("button")].filter((x) => /instalar/i.test(x.textContent || "")).length,
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
    ua: navigator.userAgent.includes("Headless"),
  }));
  await page.screenshot({ path: path.join(EVID, `ola2-publico-${nombre}-01-home.png`) });
  const t1 = Date.now();
  await click(page, nombre, page.getByRole("link", { name: /abrir el mapa interactivo/i }));
  await page.waitForURL(/\/mapa\/$/, { timeout: 30000 });
  await esperarMapa(page, 90000);
  res.mapaMs = Date.now() - t1;
  res.mapa = await page.evaluate(() => ({
    url: location.pathname + location.search,
    kinds: document.querySelectorAll(".kind-fila").length,
    clusters: document.querySelectorAll(".cluster-icono").length,
    chip: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).find((t) => /Mostrando/.test(t)),
  }));
  await abrirAsa(page, nombre);
  await page.locator("#buscador-mapa").fill("hotel");
  await page.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
  const lista = await page.evaluate(() => [...document.querySelectorAll(".buscador-resultados li button")].map((b) => ({ t: b.textContent.replace(/\s+/g, " ").trim(), s: b.querySelector("small")?.textContent || "" })));
  res.busquedaHotel = { n: lista.length, primeros: lista.slice(0, 3) };
  const idx = lista.findIndex((x) => /Sitios con contraparte real/.test(x.s));
  res.idxReal = idx;
  if (idx >= 0) {
    await click(page, nombre, page.locator(".buscador-resultados li button").nth(idx));
    await page.waitForSelector(".ficha h2", { timeout: 20000 });
    await page.waitForTimeout(500);
    res.ficha = await infoImagen(page);
    res.fichaInfo = await page.evaluate(() => ({
      nombre: document.querySelector(".ficha h2")?.textContent?.trim(),
      tipo: document.querySelector(".ficha-tipo")?.textContent?.trim(),
      desc: document.querySelector(".ficha-desc")?.textContent?.trim()?.slice(0, 120),
      url: location.pathname + location.search,
    }));
  }
  await page.screenshot({ path: path.join(EVID, `ola2-publico-${nombre}-02-ficha-real.png`) });
  // service worker
  let sw = {};
  try {
    sw.registrado = await page.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), 12000))]));
    await page.waitForTimeout(1500);
    sw.controller = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    sw.registros = await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
  } catch (e) {
    sw.error = String(e.message).slice(0, 120);
  }
  res.sw = sw;
  R.publico[nombre] = res;
  R.consola[`publico-${nombre}`] = b;
  console.log(`PUBLICO ${nombre}: home ${res.homeMs}ms ${JSON.stringify(res.home)} · mapa ${res.mapaMs}ms ${JSON.stringify(res.mapa)} · hotel n=${res.busquedaHotel.n} idxReal=${idx} · ficha=${JSON.stringify(res.fichaInfo)} figuras=${res.ficha?.figuras} · sw=${JSON.stringify(sw)} · consola c=${b.console.length} pe=${JSON.stringify(b.pageerror)} http=${JSON.stringify(b.http)} failed=${JSON.stringify(b.failed.slice(0, 3))}`);
  await ctx.close();
}

// ======================================================= OFFLINE local
async function offline() {
  const b = nuevoBucket();
  const ctx = await nuevoCtx("movil");
  const page = await ctx.newPage();
  attach(page, b, "offline");
  const res = {};
  await page.goto(LOCAL + "/mapa/", { waitUntil: "load" });
  await esperarMapa(page);
  const swReady = await page.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), 12000))]));
  await page.waitForTimeout(1500);
  res.swReady = swReady;
  res.controller = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
  await page.reload({ waitUntil: "load" });
  const tR = Date.now();
  await page.waitForSelector(".leaflet-container", { timeout: 30000 });
  await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 30000 }).catch(() => {});
  res.recargaOnlineMs = Date.now() - tR;
  res.controller2 = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
  await ctx.setOffline(true);
  let errNaveg = null;
  try { await page.reload({ waitUntil: "load", timeout: 30000 }); } catch (e) { errNaveg = String(e.message).split(/\n/)[0].slice(0, 150); }
  await page.waitForTimeout(2000);
  res.offlineRecarga = await page.evaluate(() => ({
    titulo: document.title,
    url: location.pathname + location.search,
    leaflet: Boolean(document.querySelector(".leaflet-container")),
    kinds: document.querySelectorAll(".kind-fila").length,
    clusters: document.querySelectorAll(".cluster-icono").length,
    bodyInicio: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 100),
  }));
  res.errNaveg = errNaveg;
  await page.screenshot({ path: path.join(EVID, "ola2-offline-01-recarga.png") });
  await abrirAsa(page, "movil");
  let busq = null;
  try {
    await page.locator("#buscador-mapa").fill("cajero", { timeout: 8000 });
    await page.waitForSelector(".buscador-resultados li button", { timeout: 8000 });
    busq = { res: await page.locator(".buscador-resultados li").count() };
    await page.locator(".buscador-resultados li button").first().tap();
    await page.waitForSelector(".ficha h2", { timeout: 8000 });
    busq.ficha = (await page.locator(".ficha h2").innerText()).trim();
  } catch (e) {
    busq = { error: String(e.message).split(/\n/)[0].slice(0, 140) };
  }
  res.offlineBuscar = busq;
  await page.screenshot({ path: path.join(EVID, "ola2-offline-02-buscar.png") });
  await ctx.setOffline(false);
  R.offline = res;
  R.consola["offline"] = b;
  console.log("OFFLINE:", JSON.stringify(res), "consola:", JSON.stringify({ c: b.console.length, pe: b.pageerror, http: b.http }));
  await ctx.close();
}

for (const nombre of ["escritorio", "movil"]) {
  try { await local(nombre); } catch (e) { console.log("FASE FAIL local-" + nombre, String(e.message).split(/\n/)[0].slice(0, 200)); R[`errorLocal_${nombre}`] = String(e.message).slice(0, 300); }
}
for (const nombre of ["escritorio", "movil"]) {
  try { await publico(nombre); } catch (e) { console.log("FASE FAIL publico-" + nombre, String(e.message).split(/\n/)[0].slice(0, 200)); R[`errorPublico_${nombre}`] = String(e.message).slice(0, 300); }
}
try { await offline(); } catch (e) { console.log("FASE FAIL offline", String(e.message).split(/\n/)[0].slice(0, 200)); R.errorOffline = String(e.message).slice(0, 300); }

fs.writeFileSync(path.join(EVID, "ola2-resultados.json"), JSON.stringify(R, null, 2));
console.log("listo → evidencia/T08/ola2-resultados.json");
await browser.close();
