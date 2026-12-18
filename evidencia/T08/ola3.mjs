// OLA3 T16 — QA ola 3 (rediseño, teselas, iconos, ?cat=, home) · morty@windows · local :3100
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://127.0.0.1:3100";
const EVID = path.resolve("evidencia/T08");
const CFG = {
  escritorio: { viewport: { width: 1280, height: 800 } },
  movil: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};
const R = { ejecutado: new Date().toISOString(), local: {}, offline: {} };
const browser = await chromium.launch();

function bucket() { return { console: [], pageerror: [], http: [], failed: [], tiles: [], iconos: {}, imgs: [] }; }
function attach(page, b, tag) {
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") b.console.push({ tag, tipo: m.type(), texto: m.text().slice(0, 160), url: (m.location().url || "").replace(BASE, "").slice(0, 140) });
  });
  page.on("pageerror", (e) => b.pageerror.push({ tag, texto: String(e.message).slice(0, 200) }));
  page.on("response", (r) => {
    const u = r.url();
    if (r.status() >= 400) b.http.push({ tag, status: r.status(), url: u.replace(BASE, "").slice(0, 140) });
    if (/\/tiles\/leonida\//.test(u)) {
      const m = u.match(/\/tiles\/leonida\/(\d+)\/\d+,(\d+),(\d+)\.jpg/);
      b.tiles.push({ tag, status: r.status(), z: m ? Number(m[1]) : null, x: m ? Number(m[3]) : null, y: m ? Number(m[2]) : null });
    }
    if (/\/iconos\/tipos\//.test(u)) {
      const id = (u.match(/tipos\/([^/]+)\.svg/) || [])[1];
      b.iconos[id] = r.status();
    }
    if (/\/img\//.test(u)) b.imgs.push({ url: u.replace(BASE, ""), status: r.status() });
  });
  page.on("requestfailed", (r) => b.failed.push({ tag, url: r.url().slice(0, 120), error: r.failure()?.errorText }));
}
const tilesResumen = (b, tag) => {
  const t = b.tiles.filter((x) => !tag || x.tag === tag);
  const ok = t.filter((x) => x.status === 200);
  const mal = t.filter((x) => x.status !== 200);
  const porZ = {};
  for (const x of t) { const k = `z${x.z}`; porZ[k] = porZ[k] || { ok: 0, mal: 0 }; if (x.status === 200) porZ[k].ok++; else porZ[k].mal++; }
  return { total: t.length, ok: ok.length, mal: mal.length, porZ, muestraMal: mal.slice(0, 5).map((x) => `${x.z},${x.y},${x.x}:${x.status}`) };
};

async function esperarMapa(page, timeout = 90000) {
  await page.waitForSelector(".leaflet-container", { timeout });
  await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout });
  await page.waitForFunction(() => document.querySelectorAll(".cluster-icono").length > 0 && !document.body.innerText.includes("Dibujando"), null, { timeout });
}
const abrirAsa = async (page, nombre) => {
  if (nombre !== "movil") return;
  if (!(await page.evaluate(() => document.querySelector(".panel")?.classList.contains("abierto")))) {
    await page.locator(".panel-asa").tap();
    await page.waitForFunction(() => document.querySelector(".panel")?.classList.contains("abierto"), null, { timeout: 8000 });
    await page.waitForTimeout(450);
  }
};
const click = async (page, nombre, loc) => (nombre === "movil" ? loc.tap() : loc.click());
const estadoMapa = (page) =>
  page.evaluate(() => {
    const cont = document.querySelector(".mapa-lienzo").getBoundingClientRect();
    const tiles = [...document.querySelectorAll(".leaflet-tile")].map((t) => {
      const r = t.getBoundingClientRect();
      const src = t.getAttribute("src") || "";
      const m = src.match(/\/tiles\/leonida\/(\d+)\/\d+,(\d+),(\d+)\.jpg/);
      return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), left: Math.round(r.left), cargado: t.complete && t.naturalWidth > 0, z: m ? Number(m[1]) : null };
    });
    const cargados = tiles.filter((t) => t.cargado);
    const wMed = cargados.length ? cargados.map((t) => t.w).sort((a, b) => a - b)[Math.floor(cargados.length / 2)] : 0;
    // cobertura: muestreo de puntos dentro del lienzo y si caen en alguna tesela cargada
    let tot = 0, cob = 0;
    for (let y = cont.top + 4; y < cont.bottom; y += 36) for (let x = cont.left + 4; x < cont.right; x += 36) { tot++; if (cargados.some((t) => x >= t.left && x < t.left + t.w && y >= t.top && y < t.top + t.h)) cob++; }
    const zoomDerivado = wMed ? Math.round(Math.log2(wMed / 256) * 100) / 100 : null;
    const etiquetas = [...document.querySelectorAll(".mapa-etiqueta")].map((e) => { const r = e.getBoundingClientRect(); return { t: (e.textContent || "").trim(), visible: r.top > cont.top && r.bottom < cont.bottom && r.left > cont.left && r.right < cont.right }; }).filter((e) => e.visible).map((e) => e.t);
    const chip = [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).find((t) => /Mostrando/.test(t)) || null;
    const zoomBtn = document.querySelector(".leaflet-control-zoom-in");
    return {
      cont: { w: Math.round(cont.width), h: Math.round(cont.height), top: Math.round(cont.top) },
      tilesDom: tiles.length, tilesCargados: cargados.length,
      zsPedidosEnDom: [...new Set(tiles.map((t) => t.z))],
      wMed, zoomDerivado, coberturaPct: tot ? Math.round((cob / tot) * 100) : null,
      etiquetasVisibles: etiquetas.slice(0, 8), chip,
      zoomInDisponible: zoomBtn ? !zoomBtn.classList.contains("leaflet-disabled") && zoomBtn.getAttribute("aria-disabled") !== "true" : null,
    };
  });

async function local(nombre) {
  const b = bucket();
  const res = {};
  const ctx = await browser.newContext({ ...CFG[nombre], acceptDownloads: true });
  const page = await ctx.newPage();
  attach(page, b, `${nombre}`);
  const shot = (n, full = false) => page.screenshot({ path: path.join(EVID, `ola3-${nombre}-${n}.png`), fullPage: full });

  // ---------- Home
  const t0 = Date.now();
  await page.goto(BASE + "/", { waitUntil: "load" });
  const homeMs = Date.now() - t0;
  await page.waitForSelector("h1");
  await page.waitForTimeout(500);
  res.home = await page.evaluate(() => {
    const img = document.querySelector(".hero-visual img");
    const fig = document.querySelector(".hero-visual");
    const r = fig?.getBoundingClientRect();
    const ri = img?.getBoundingClientRect();
    const tarjetas = [...document.querySelectorAll(".cat-rejilla .cat-tarjeta")].map((a) => ({ href: a.getAttribute("href"), txt: (a.textContent || "").replace(/\s+/g, " ").trim(), icono: Boolean(a.querySelector(".icono-tipo")), mask: getComputedStyle(a.querySelector(".icono-tipo") || document.body).maskImage || getComputedStyle(a.querySelector(".icono-tipo") || document.body).webkitMaskImage || "" }));
    return {
      h1: document.querySelector("h1")?.textContent?.trim(),
      hero: img ? { src: img.getAttribute("src"), complete: img.complete, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, fig: r && { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), bottom: Math.round(r.bottom) }, img: ri && { w: Math.round(ri.width), h: Math.round(ri.height) }, ratio: ri ? Math.round((ri.width / ri.height) * 100) / 100 : null } : null,
      tarjetas: tarjetas.length,
      tarjetasInfo: tarjetas.map((x) => `${x.txt.slice(0, 34)}|${x.href}|icono=${x.icono}|mask=${/tipos\/[a-z]+\.svg/.test(x.mask) ? "ok" : "NO"}`),
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bodyH: document.body.scrollHeight,
    };
  });
  res.homeMs = homeMs;
  await shot("00-home");
  await shot("00-home-completa", true);
  console.log(`LOCAL ${nombre} HOME ${homeMs}ms: ${JSON.stringify({ hero: res.home.hero, tarjetas: res.home.tarjetas, sw: res.home.sw, cw: res.home.cw })}`);
  console.log(`  tarjetas: ${res.home.tarjetasInfo.join(" ;; ")}`);

  // clic en la 1.ª tarjeta de categoría
  const primerHref = await page.locator(".cat-rejilla .cat-tarjeta").first().getAttribute("href");
  await click(page, nombre, page.locator(".cat-rejilla .cat-tarjeta").first());
  await page.waitForURL(/\/mapa\/\?cat=/, { timeout: 30000 });
  await esperarMapa(page);
  await page.waitForTimeout(300);
  res.catDesdeHome = await page.evaluate(() => ({
    url: location.pathname + location.search,
    activos: [...document.querySelectorAll(".kind-fila:not(.apagado) .kind-nombre")].map((e) => e.textContent.trim()),
    todos: document.querySelectorAll(".kind-fila").length,
    apagados: document.querySelectorAll(".kind-fila.apagado").length,
    chip: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).find((t) => /Mostrando/.test(t)),
    aria1: document.querySelector(".kind-fila .interruptor")?.getAttribute("aria-checked"),
  }));
  console.log(`LOCAL ${nombre} cat desde home (href=${primerHref}): ${JSON.stringify(res.catDesdeHome)}`);
  await shot("01-cat-desde-home");

  // ---------- ?cat=flamingo / reales / xyz
  res.catUrl = {};
  for (const [cat, esperado] of [["flamingo", 125], ["reales", 1019], ["xyz", null]]) {
    await page.goto(BASE + "/mapa/?cat=" + cat, { waitUntil: "load" });
    await esperarMapa(page);
    await page.waitForTimeout(700);
    const s = await page.evaluate(() => ({
      url: location.pathname + location.search,
      activos: [...document.querySelectorAll(".kind-fila:not(.apagado) .kind-nombre")].map((e) => e.textContent.trim()),
      filas: document.querySelectorAll(".kind-fila").length,
      apagados: document.querySelectorAll(".kind-fila.apagado").length,
      on: [...document.querySelectorAll(".kind-fila .interruptor")].filter((x) => x.getAttribute("aria-checked") === "true").length,
      chip: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).find((t) => /Mostrando/.test(t)),
      clusters: document.querySelectorAll(".cluster-icono").length,
      sumaClusters: [...document.querySelectorAll(".cluster-icono span")].map((e) => Number((e.textContent || "").replace(/\./g, "")) || 0).reduce((a, b) => a + b, 0),
      error: document.querySelector(".panel-cuerpo p")?.textContent?.trim().slice(0, 80) || null,
    }));
    res.catUrl[cat] = s;
    await shot(`02-cat-${cat}`);
    console.log(`LOCAL ${nombre} ?cat=${cat}: ${JSON.stringify(s)}`);
  }

  // ---------- iconos en panel y ficha
  await page.goto(BASE + "/mapa/", { waitUntil: "load" });
  await esperarMapa(page);
  await abrirAsa(page, nombre);
  await page.evaluate(() => { const c = document.querySelector(".panel-cuerpo"); if (c) c.scrollTop = c.scrollHeight; });
  await page.waitForTimeout(600);
  res.iconos = await page.evaluate(() => {
    const filas = [...document.querySelectorAll(".kind-fila")];
    const conIcono = filas.map((f) => {
      const el = f.querySelector(".icono-tipo, svg, .kind-punto");
      if (!el) return { ok: false };
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const mask = cs.maskImage || cs.webkitMaskImage || "";
      return { ok: r.width > 0 && r.height > 0, tag: el.tagName, w: Math.round(r.width), h: Math.round(r.height), mask: (mask.match(/tipos\/([a-z0-9-]+)\.svg/) || [])[1] || (mask ? mask.slice(0, 40) : null) };
    });
    const emojiEnFila = filas.filter((f) => /[\u{1F300}-\u{1FAFF}]/u.test(f.querySelector(".kind-nombre")?.textContent || "")).length;
    return { filas: filas.length, conIconoOk: conIcono.filter((x) => x.ok).length, muestra: conIcono.slice(0, 4), emojiEnFila };
  });
  console.log(`LOCAL ${nombre} iconos panel: ${JSON.stringify({ filas: res.iconos.filas, conIconoOk: res.iconos.conIconoOk, emojiEnFila: res.iconos.emojiEnFila, muestra: res.iconos.muestra })}`);
  await shot("03-iconos-panel");

  // ---------- mapa: carga inicial + zoom máximo
  b.tiles.length = 0;
  await page.goto(BASE + "/mapa/", { waitUntil: "load" });
  await esperarMapa(page);
  await page.waitForTimeout(1200);
  const ini = await estadoMapa(page);
  const tilesIni = tilesResumen(b, nombre);
  await shot("04-mapa-inicial");
  console.log(`LOCAL ${nombre} MAPA INICIAL: ${JSON.stringify(ini)} · tiles=${JSON.stringify(tilesIni)}`);

  // zoom con botones hasta el máximo
  const tz = Date.now();
  let clicks = 0;
  for (let i = 0; i < 30; i++) {
    const dis = await page.evaluate(() => { const z = document.querySelector(".leaflet-control-zoom-in"); return !z || z.classList.contains("leaflet-disabled") || z.getAttribute("aria-disabled") === "true"; });
    if (dis) break;
    await click(page, nombre, page.locator(".leaflet-control-zoom-in"));
    clicks++;
    await page.waitForTimeout(320);
  }
  await page.waitForTimeout(2500);
  const zMax = await estadoMapa(page);
  const tilesZ = tilesResumen(b, nombre);
  res.mapa = { ini, tilesIni, clicks, msZoom: Date.now() - tz, zMax, tilesZ };
  await shot("05-mapa-zoom-max");
  console.log(`LOCAL ${nombre} ZOOM MAX: clicks=${clicks} ${Date.now() - tz}ms ${JSON.stringify(zMax)} · tilesAcum=${JSON.stringify(tilesZ)}`);
  // rueda: un paso atrás con la rueda y comprobar que cambia
  const wAntes = (await estadoMapa(page)).wMed;
  await page.mouse.move(900, 400);
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(900);
  const wDespues = (await estadoMapa(page)).wMed;
  res.mapa.rueda = { wAntes, wDespues, cambio: wAntes !== wDespues };
  console.log(`LOCAL ${nombre} RUEDA: ${JSON.stringify(res.mapa.rueda)}`);

  // ---------- Fix T15: ficha sin figure ni img externa + compartir (toast) + smoke
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE }).catch(() => {});
  await page.goto(BASE + "/mapa/?p=clothing-001", { waitUntil: "load" });
  await page.waitForSelector(".ficha h2", { timeout: 40000 });
  await page.waitForTimeout(800);
  res.ficha = await page.evaluate(() => ({
    nombre: document.querySelector(".ficha h2")?.textContent?.trim(),
    figuras: document.querySelectorAll(".ficha figure").length,
    imgs: document.querySelectorAll(".ficha img").length,
    fichaImagen: document.querySelectorAll("img.ficha-imagen").length,
    desc: document.querySelector(".ficha-desc")?.textContent?.trim().slice(0, 80),
    tipoChip: document.querySelector(".ficha-tipo")?.innerHTML?.replace(/\s+/g, " ").slice(0, 220),
    tieneIconoEnChip: Boolean(document.querySelector(".ficha-tipo .icono-tipo, .ficha-tipo svg")),
    srcIconoChip: (() => { const e = document.querySelector(".ficha-tipo .icono-tipo"); if (!e) return null; const cs = getComputedStyle(e); return (cs.maskImage || cs.webkitMaskImage || "").slice(0, 80); })(),
    altoFicha: Math.round(document.querySelector(".ficha")?.getBoundingClientRect().height || 0),
  }));
  await shot("06-ficha-clothing-001");
  console.log(`LOCAL ${nombre} FICHA clothing-001: ${JSON.stringify(res.ficha)}`);
  const externos = b.http.filter((h) => /fbritoferreira/.test(h.url)).length + b.failed.filter((f) => /fbritoferreira/.test(f.url)).length;
  res.externosFbrito = externos;

  // compartir con permiso
  await click(page, nombre, page.getByRole("button", { name: /compartir enlace/i }));
  let toast = null;
  try {
    await page.waitForSelector(".toast", { timeout: 5000 });
    toast = await page.evaluate(() => ({ texto: document.querySelector(".toast")?.textContent?.trim(), role: document.querySelector(".toast")?.getAttribute("role"), visible: (() => { const r = document.querySelector(".toast").getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; })() }));
  } catch (e) { toast = { error: String(e.message).slice(0, 100) }; }
  const clip = await page.evaluate(async () => { try { return await navigator.clipboard.readText(); } catch (e) { return "ERR:" + String(e.message).slice(0, 60); } });
  res.compartirOk = { toast, clip, url: page.url() };
  await shot("07-compartir-toast");
  console.log(`LOCAL ${nombre} COMPARTIR (con permiso): ${JSON.stringify(res.compartirOk)}`);

  // búsqueda cajero + export (smoke normal)
  await page.getByRole("button", { name: /volver a la lista/i }).click().catch(async () => { if (nombre === "movil") { await abrirAsa(page, nombre); await page.getByRole("button", { name: /volver a la lista/i }).tap(); } });
  await page.waitForSelector(".kind-fila", { timeout: 15000 });
  await page.locator("#buscador-mapa").fill("cajero");
  await page.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
  const nRes = await page.locator(".buscador-resultados li").count();
  await click(page, nombre, page.locator(".buscador-resultados li button").first());
  await page.waitForSelector(".ficha h2", { timeout: 20000 });
  await click(page, nombre, page.locator(".ficha-acciones button").first());
  await page.waitForFunction(() => /✓\s*Encontrado/.test(document.querySelectorAll(".ficha-acciones button")[0]?.textContent || ""), null, { timeout: 8000 });
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector(".ficha h2", { timeout: 40000 });
  await page.waitForTimeout(400);
  const btnTras = (await page.locator(".ficha-acciones button").first().innerText()).trim();
  await click(page, nombre, page.getByRole("button", { name: /volver a la lista/i }));
  await page.waitForSelector(".kind-fila", { timeout: 15000 });
  await click(page, nombre, page.getByRole("button", { name: /mi progreso/i }));
  await page.waitForSelector(".modal", { timeout: 8000 });
  const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 20000 }), click(page, nombre, page.getByRole("button", { name: /exportar archivo/i }))]);
  const f = path.join(EVID, `gtall6-progreso-${nombre}-ola3.json`);
  await dl.saveAs(f);
  const j = JSON.parse(fs.readFileSync(f, "utf-8"));
  res.smoke = { nRes, btnTras, archivo: dl.suggestedFilename(), app: j.app, puntos: Object.keys(j.puntos || {}), entrada: j.puntos[Object.keys(j.puntos || {})[0]] };
  console.log(`LOCAL ${nombre} SMOKE: ${JSON.stringify(res.smoke)}`);
  res.consola = { console: b.console.length, consoleNoTile: b.console.filter((c) => !/tiles\/leonida/.test(c.url + c.texto)).length, pageerror: b.pageerror, http: b.http.length, httpNoTile: b.http.filter((h) => !/tiles\/leonida/.test(h.url)), iconos: { pedidos: Object.keys(b.iconos).length, mal: Object.entries(b.iconos).filter(([, s]) => s !== 200).slice(0, 5), ok: Object.values(b.iconos).filter((s) => s === 200).length }, imgs: b.imgs };
  R.local[nombre] = res;
  console.log(`LOCAL ${nombre} CONSOLA/RED: ${JSON.stringify({ console: b.console.length, consoleNoTile: res.consola.consoleNoTile, sampleConsole: b.console.slice(0, 4), pageerror: b.pageerror, http: b.http.length, httpNoTile: res.consola.httpNoTile.slice(0, 5), iconos: res.consola.iconos, imgs: b.imgs })}`);
  await ctx.close();

  // ---------- compartir SIN permiso (toast de error) — contexto aparte sin grant y writeText que falla
  const ctx2 = await browser.newContext(CFG[nombre]);
  await ctx2.addInitScript(() => {
    try { Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("NotAllowedError")), readText: () => Promise.reject(new Error("NotAllowedError")) }, configurable: true }); } catch {}
  });
  const p2 = await ctx2.newPage();
  const b2 = bucket();
  attach(p2, b2, `${nombre}-sinpermiso`);
  await p2.goto(BASE + "/mapa/?p=clothing-001", { waitUntil: "load" });
  await p2.waitForSelector(".ficha h2", { timeout: 40000 });
  await click(p2, nombre, p2.getByRole("button", { name: /compartir enlace/i }));
  let toast2 = null;
  try {
    await p2.waitForSelector(".toast", { timeout: 5000 });
    toast2 = await p2.evaluate(() => ({ texto: document.querySelector(".toast")?.textContent?.trim(), visible: (() => { const r = document.querySelector(".toast").getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight; })() }));
  } catch (e) { toast2 = { error: String(e.message).slice(0, 100) }; }
  await p2.screenshot({ path: path.join(EVID, `ola3-${nombre}-08-compartir-sin-permiso.png`) });
  res.compartirError = { toast: toast2, pageerror: b2.pageerror, console: b2.console.length };
  console.log(`LOCAL ${nombre} COMPARTIR (sin permiso): ${JSON.stringify(res.compartirError)}`);
  await ctx2.close();
}

// ---------- OFFLINE local (SW v2) — tras visita online con búsqueda
async function offline() {
  const b = bucket();
  const ctx = await browser.newContext(CFG.movil);
  const page = await ctx.newPage();
  attach(page, b, "offline");
  const res = {};
  await page.goto(BASE + "/mapa/", { waitUntil: "load" });
  await esperarMapa(page);
  res.swReady = await page.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), 12000))]));
  await page.waitForTimeout(2000);
  res.controller = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
  res.caches = await page.evaluate(async () => { const o = {}; for (const k of await caches.keys()) { const reqs = (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname); o[k] = { n: reqs.length, busqueda: reqs.includes("/datos/busqueda.json"), indice: reqs.includes("/datos/indice.json"), tiles: reqs.filter((u) => u.startsWith("/tiles/")).length, iconos: reqs.filter((u) => u.startsWith("/iconos/tipos/")).length }; } return o; });
  await page.reload({ waitUntil: "load" });
  await esperarMapa(page);
  await page.waitForTimeout(1500);
  res.caches2 = await page.evaluate(async () => { const o = {}; for (const k of await caches.keys()) { const reqs = (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname); o[k] = { n: reqs.length, tiles: reqs.filter((u) => u.startsWith("/tiles/")).length, iconos: reqs.filter((u) => u.startsWith("/iconos/tipos/")).length }; } return o; });
  b.tiles.length = 0;
  await ctx.setOffline(true);
  let errN = null;
  try { await page.reload({ waitUntil: "load", timeout: 30000 }); } catch (e) { errN = String(e.message).split(/\n/)[0].slice(0, 120); }
  await page.waitForTimeout(2500);
  res.offlineRecarga = await page.evaluate(() => ({
    titulo: document.title, leaflet: Boolean(document.querySelector(".leaflet-container")), kinds: document.querySelectorAll(".kind-fila").length,
    clusters: document.querySelectorAll(".cluster-icono").length, tilesDom: document.querySelectorAll(".leaflet-tile").length,
    tilesCargados: [...document.querySelectorAll(".leaflet-tile")].filter((t) => t.complete && t.naturalWidth > 0).length,
    asa: document.querySelector(".panel-asa")?.textContent?.trim(),
  }));
  res.errNaveg = errN;
  await page.screenshot({ path: path.join(EVID, "ola3-offline-01-recarga.png") });
  await abrirAsa(page, "movil");
  let busq;
  try {
    await page.locator("#buscador-mapa").fill("cajero");
    await page.waitForSelector(".buscador-resultados li button", { timeout: 8000 });
    busq = { res: await page.locator(".buscador-resultados li").count(), primero: (await page.locator(".buscador-resultados li button").first().innerText()).replace(/\s+/g, " ").slice(0, 60) };
    await page.locator(".buscador-resultados li button").first().tap();
    await page.waitForSelector(".ficha h2", { timeout: 8000 });
    busq.ficha = (await page.locator(".ficha h2").innerText()).trim();
    busq.figuras = await page.locator(".ficha figure").count();
  } catch (e) { busq = { error: String(e.message).split(/\n/)[0].slice(0, 140) }; }
  res.offlineBuscar = busq;
  await page.screenshot({ path: path.join(EVID, "ola3-offline-02-buscar.png") });
  res.tilesOffline = tilesResumen(b, "offline");
  res.consola = { console: b.console.slice(0, 6), consoleN: b.console.length, pageerror: b.pageerror, http: b.http.slice(0, 6), httpN: b.http.length };
  R.offline = res;
  console.log("OFFLINE:", JSON.stringify(res));
  await ctx.setOffline(false);
  await ctx.close();
}

for (const nombre of ["escritorio", "movil"]) {
  try { await local(nombre); } catch (e) { console.log("FASE FAIL local-" + nombre, String(e.message).split(/\n/)[0].slice(0, 200)); R[`errorLocal_${nombre}`] = String(e.message).slice(0, 300); }
}
try { await offline(); } catch (e) { console.log("FASE FAIL offline", String(e.message).split(/\n/)[0].slice(0, 200)); R.errorOffline = String(e.message).slice(0, 300); }
fs.writeFileSync(path.join(EVID, "ola3-resultados.json"), JSON.stringify(R, null, 2));
console.log("listo → evidencia/T08/ola3-resultados.json");
await browser.close();
