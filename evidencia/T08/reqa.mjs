// REQA T08 — re-verificación de defectos sobre el build congelado (out/ servido en :3100)
// Uso: node evidencia/T08/reqa.mjs   (desde C:/HelixCore/projects/equipo/gta6)
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const BASE = "http://127.0.0.1:3100";
const EVID = path.resolve("evidencia/T08");
const TOTAL = 9305;

function buildSig() {
  const out = path.resolve("out");
  const h = crypto.createHash("sha256");
  const files = ["mapa/index.html", "index.html", "sw.js"];
  const meta = {};
  for (const f of files) {
    const p = path.join(out, f);
    const st = fs.statSync(p);
    h.update(fs.readFileSync(p));
    meta[f] = st.mtime.toISOString();
  }
  const cd = path.join(out, "_next", "static", "chunks");
  const chunks = fs.readdirSync(cd).filter((f) => f.endsWith(".js")).sort();
  for (const c of chunks) h.update(c);
  meta.chunks = chunks.length;
  meta.ultimoChunk = new Date(Math.max(...chunks.map((c) => fs.statSync(path.join(cd, c)).mtimeMs))).toISOString();
  return { sha: h.digest("hex").slice(0, 12), ...meta };
}

function bucket() {
  return { console: [], pageerror: [], http: [], failed: [] };
}
function attach(page, b, tag) {
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") b.console.push({ tag, tipo: m.type(), texto: m.text().slice(0, 240) });
  });
  page.on("pageerror", (e) => b.pageerror.push({ tag, texto: String(e.message).slice(0, 240) }));
  page.on("response", (r) => {
    if (r.status() >= 400) b.http.push({ tag, status: r.status(), url: r.url().replace(BASE, "").slice(0, 150) });
  });
  page.on("requestfailed", (r) => b.failed.push({ tag, url: r.url().replace(BASE, "").slice(0, 120), error: r.failure()?.errorText }));
}

const CFG = {
  escritorio: { viewport: { width: 1280, height: 800 } },
  movil: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};

const out = { ejecutado: new Date().toISOString(), build: buildSig(), d1: {}, d2: {}, d3: {}, d5: {}, soloNoEncontrados: {}, smoke: {}, consola: bucket() };

const browser = await chromium.launch();

async function esperarMapa(page) {
  await page.waitForSelector(".leaflet-container", { timeout: 60000 });
  await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 60000 });
  await page.waitForFunction(() => document.querySelectorAll(".cluster-icono").length > 0 && !document.body.innerText.includes("Dibujando"), null, { timeout: 60000 });
}

// ---------------- D1: Activar todas
async function d1(nombre) {
  const ctx = await browser.newContext(CFG[nombre]);
  const page = await ctx.newPage();
  attach(page, out.consola, `${nombre}-d1`);
  await page.goto(BASE + "/mapa/", { waitUntil: "networkidle" });
  await page.waitForSelector(".kind-fila", { timeout: 60000 });
  await page.getByRole("button", { name: "Desactivar todas", exact: true }).click();
  await page.waitForFunction(() => (document.querySelector(".panel-cuerpo")?.textContent || "").includes("Mostrando"), null, { timeout: 15000 });
  await page.waitForTimeout(300);
  const antes = await page.evaluate(() => ({
    chips: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).filter((t) => /Mostrando|Cargando|Dibujando/.test(t)),
    clusters: document.querySelectorAll(".cluster-icono").length,
  }));
  // grabador de frames (rAF) para medir latencia de la UI
  await page.evaluate(() => {
    window.__frames = [];
    window.__stopFrames = false;
    const loop = (t) => {
      window.__frames.push(t);
      if (!window.__stopFrames) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  const t0 = Date.now();
  await page.getByRole("button", { name: "Activar todas", exact: true }).click();
  const msHilo = await page.evaluate(
    () =>
      new Promise((res) => {
        const t = performance.now();
        requestAnimationFrame(() => requestAnimationFrame(() => res(Math.round(performance.now() - t))));
      }),
  );
  let msUi = null;
  let ok = true;
  try {
    await page.waitForFunction(
      (total) => {
        const texto = document.querySelector(".panel-cuerpo")?.textContent || "";
        const sinDibujando = !texto.includes("Dibujando");
        const m = texto.match(/Mostrando\s+([\d.]+)\s+puntos/);
        const n = m ? Number(m[1].replace(/\./g, "")) : -1;
        return sinDibujando && n === total;
      },
      TOTAL,
      { timeout: 180000 },
    );
    msUi = Date.now() - t0;
  } catch (e) {
    ok = false;
  }
  const msTotal = Date.now() - t0;
  await page.waitForTimeout(1200);
  const info = await page.evaluate(() => {
    window.__stopFrames = true;
    const f = window.__frames || [];
    let maxGap = 0;
    for (let i = 1; i < f.length; i++) maxGap = Math.max(maxGap, f[i] - f[i - 1]);
    const clusters = [...document.querySelectorAll(".cluster-icono span")].map((e) => Number((e.textContent || "").replace(/\./g, "")) || 0);
    const texto = document.querySelector(".panel-cuerpo")?.textContent || "";
    const m = texto.match(/Mostrando\s+([\d.]+)\s+puntos/);
    return {
      chips: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).filter((t) => /Mostrando|Cargando|Dibujando/.test(t)),
      mostrando: m ? m[1] : null,
      clusters: clusters.length,
      sumaClusters: clusters.reduce((a, b) => a + b, 0),
      frames: f.length,
      maxGapFrameMs: Math.round(maxGap),
      activos: document.querySelectorAll(".kind-fila:not(.apagado)").length,
      texto: texto.replace(/\s+/g, " ").slice(0, 200),
    };
  });
  await page.screenshot({ path: path.join(EVID, `reqa-${nombre}-d1-activar-todas.png`) });
  out.d1[nombre] = { ok, msHilo, msUi, msTotal, antes, ...info };
  console.log(`D1 ${nombre}: ok=${ok} msHilo=${msHilo} msUi(etiqueta+Dibujando fuera)=${msUi} msTotal=${msTotal} mostrando=${info.mostrando} clusters=${info.clusters} suma=${info.sumaClusters} maxGapFrame=${info.maxGapFrameMs}ms frames=${info.frames} | ${info.chips.join(" | ")}`);
  await ctx.close();
}

// ---------------- D2 + D5 (móvil)
async function d2() {
  const ctx = await browser.newContext(CFG.movil);
  const page = await ctx.newPage();
  attach(page, out.consola, "movil-d2");
  await page.goto(BASE + "/mapa/", { waitUntil: "networkidle" });
  await esperarMapa(page);
  await page.waitForTimeout(400);
  const geo = async () =>
    page.evaluate(() => {
      const r = (s) => {
        const e = document.querySelector(s);
        if (!e) return null;
        const b = e.getBoundingClientRect();
        const cs = getComputedStyle(e);
        return { top: Math.round(b.top), bottom: Math.round(b.bottom), h: Math.round(b.height), w: Math.round(b.width), vis: cs.visibility, display: cs.display, hit: (() => { const x = Math.min(Math.max(b.left + b.width / 2, 1), innerWidth - 1), y = Math.min(Math.max(b.top + b.height / 2, 1), innerHeight - 1); const el = document.elementFromPoint(x, y); return el ? (e.contains(el) ? "self" : el.tagName + "." + String(el.className).slice(0, 30)) : null; })() };
      };
      return {
        vh: innerHeight,
        panel: r(".panel"),
        asa: r(".panel-asa"),
        asaTexto: document.querySelector(".panel-asa")?.textContent?.trim(),
        tope: r(".panel-tope"),
        buscador: r("#buscador-mapa"),
        zoom: r(".leaflet-control-zoom"),
        atrib: r(".leaflet-control-attribution"),
        ficha: r(".ficha"),
        fichaAcciones: r(".ficha-acciones"),
        nota: r("#nota-punto"),
        fila: r(".kind-fila"),
        bodyH: document.body.scrollHeight,
        sw: document.documentElement.scrollWidth,
      };
    });
  const colapsado = await geo();
  await page.screenshot({ path: path.join(EVID, "reqa-movil-d2-panel-colapsado.png") });
  await page.locator(".panel-asa").tap();
  await page.waitForFunction(() => document.querySelector(".panel")?.classList.contains("abierto"), null, { timeout: 8000 });
  await page.waitForTimeout(500);
  const abierto = await geo();
  await page.screenshot({ path: path.join(EVID, "reqa-movil-d2-panel-abierto.png") });
  // ficha dentro de pantalla
  await page.locator("#buscador-mapa").fill("cajero");
  await page.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
  await page.locator(".buscador-resultados li button").first().tap();
  await page.waitForSelector(".ficha h2", { timeout: 20000 });
  await page.waitForTimeout(400);
  const conFicha = await geo();
  await page.screenshot({ path: path.join(EVID, "reqa-movil-d2-ficha.png") });
  // D5: marcar encontrado -> volver a la lista -> asa y progreso con 1 encontrado
  await page.locator(".ficha-acciones button").first().tap();
  await page.waitForFunction(() => /✓\s*Encontrado/.test(document.querySelectorAll(".ficha-acciones button")[0]?.textContent || ""), null, { timeout: 8000 });
  await page.getByRole("button", { name: /volver a la lista/i }).tap();
  await page.waitForSelector(".kind-fila", { timeout: 15000 });
  await page.waitForTimeout(300);
  const progreso = await page.evaluate(() => document.querySelector(".progreso-texto")?.textContent?.trim().replace(/\s+/g, " ") || null);
  await page.locator(".panel-asa").tap();
  await page.waitForFunction(() => !document.querySelector(".panel")?.classList.contains("abierto"), null, { timeout: 8000 });
  await page.waitForTimeout(450);
  const asa1 = await page.evaluate(() => document.querySelector(".panel-asa")?.textContent?.trim());
  await page.screenshot({ path: path.join(EVID, "reqa-movil-d5-asa-1-encontrado.png") });
  out.d2 = { colapsado, abierto, conFicha };
  out.d5.movil = { progreso, asa: asa1 };
  console.log("D2 colapsado:", JSON.stringify({ asa: colapsado.asaTexto, asaRect: colapsado.asa, topeVis: colapsado.tope, buscador: colapsado.buscador, atrib: colapsado.atrib, zoom: colapsado.zoom, bodyH: colapsado.bodyH }));
  console.log("D2 abierto:", JSON.stringify({ panel: abierto.panel, topeVis: abierto.tope?.vis, buscador: abierto.buscador, ficha: conFicha.ficha, acc: conFicha.fichaAcciones, nota: conFicha.nota, fila: conFicha.fila, sw: abierto.sw }));
  console.log("D5 movil:", JSON.stringify(out.d5.movil));
  await ctx.close();
}

// ---------------- D3: pageerror al navegar Guías desde /mapa/?p=...
async function d3(nombre, veces = 5) {
  const res = { veces, pageerror: 0, detalle: [], http: [], console: [] };
  for (let i = 0; i < veces; i++) {
    const ctx = await browser.newContext(CFG[nombre]);
    const page = await ctx.newPage();
    page.on("pageerror", (e) => {
      res.pageerror += 1;
      res.detalle.push(String(e.message).slice(0, 200));
    });
    page.on("console", (m) => {
      if (m.type() === "error") res.console.push(m.text().slice(0, 160));
    });
    page.on("response", (r) => {
      if (r.status() >= 400) res.http.push(r.status() + " " + r.url().replace(BASE, ""));
    });
    await page.goto(BASE + "/mapa/?p=clothing-001", { waitUntil: "load" });
    await page.waitForSelector(".ficha h2", { timeout: 30000 });
    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("link", { name: "Guías", exact: true }).click();
    await page.waitForURL(/\/guias\/$/, { timeout: 20000 });
    await page.waitForSelector(".lista-piezas .tarjeta h3 a", { timeout: 15000 });
    await page.waitForTimeout(400);
    if (i === 0) await page.screenshot({ path: path.join(EVID, `reqa-${nombre}-d3-guias.png`) });
    await ctx.close();
  }
  out.d3[nombre] = res;
  console.log(`D3 ${nombre}: pageerror=${res.pageerror}/${veces} http=${JSON.stringify(res.http)} console=${JSON.stringify(res.console)} ${JSON.stringify(res.detalle)}`);
}

// ---------------- Solo no encontrados (punto de "vegas")
async function soloNoEncontrados(nombre) {
  const r = {};
  const ctx = await browser.newContext(CFG[nombre]);
  const page = await ctx.newPage();
  attach(page, out.consola, `${nombre}-solo`);
  await page.goto(BASE + "/mapa/", { waitUntil: "networkidle" });
  await esperarMapa(page);
  await page.locator("#buscador-mapa").fill("vegan");
  await page.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
  const primerRes = (await page.locator(".buscador-resultados li button").first().innerText()).replace(/\s+/g, " ").trim();
  r.primerResultado = primerRes;
  await page.locator(".buscador-resultados li button").first().click();
  await page.waitForSelector(".ficha h2", { timeout: 20000 });
  await page.waitForTimeout(300);
  r.nombre = (await page.locator(".ficha h2").innerText()).trim();
  r.tipo = (await page.locator(".ficha-tipo").innerText()).trim();
  r.url = new URL(page.url()).search;
  const tipoNombre = r.tipo.replace(/^\S+\s+/, "").trim();
  await page.getByRole("button", { name: /marcar encontrado/i }).click();
  await page.waitForFunction(() => /✓\s*Encontrado/.test(document.querySelectorAll(".ficha-acciones button")[0]?.textContent || ""), null, { timeout: 8000 });
  await page.getByRole("button", { name: /volver a la lista/i }).click();
  await page.waitForSelector(".kind-fila", { timeout: 15000 });
  await page.waitForTimeout(300);
  const fila = page.locator(".kind-fila", { hasText: tipoNombre }).first();
  await fila.scrollIntoViewIfNeeded();
  if ((await fila.locator(".kind-solo").count()) === 0) await fila.locator(".kind-boton").click();
  await fila.locator(".kind-solo").click();
  const chipNum = async () =>
    page.evaluate(() => {
      const t = [...document.querySelectorAll(".chip")].map((c) => c.textContent || "").find((x) => /Mostrando/.test(x)) || "";
      const m = t.match(/Mostrando\s+([\d.]+)\s+puntos/);
      return { texto: t.trim(), n: m ? Number(m[1].replace(/\./g, "")) : -1 };
    });
  await page.waitForTimeout(500);
  await page.waitForFunction(() => !(document.querySelector(".panel-cuerpo")?.textContent || "").includes("Dibujando"), null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const antes = await chipNum();
  const clAntes = await page.evaluate(() => [...document.querySelectorAll(".cluster-icono span")].map((e) => Number((e.textContent || "").replace(/\./g, "")) || 0).reduce((a, b) => a + b, 0));
  await page.screenshot({ path: path.join(EVID, `reqa-${nombre}-solo-antes.png`) });
  const cb = page.locator('label.chip:has-text("Solo no encontrados") input[type="checkbox"]');
  await cb.scrollIntoViewIfNeeded();
  await cb.check();
  let t = null;
  const t0 = Date.now();
  for (let i = 0; i < 60; i++) {
    const c = await chipNum();
    if (antes.n >= 0 && c.n === antes.n - 1) {
      t = Date.now() - t0;
      break;
    }
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(800);
  const despues = await chipNum();
  const clDespues = await page.evaluate(() => [...document.querySelectorAll(".cluster-icono span")].map((e) => Number((e.textContent || "").replace(/\./g, "")) || 0).reduce((a, b) => a + b, 0));
  await page.screenshot({ path: path.join(EVID, `reqa-${nombre}-solo-despues.png`) });
  await cb.uncheck();
  await page.waitForTimeout(900);
  const tras = await chipNum();
  Object.assign(r, { tipoNombre, antes, despues, tras, tCambioMs: t, clAntes, clDespues, ok: despues.n === antes.n - 1 });
  out.soloNoEncontrados[nombre] = r;
  console.log(`SOLO-NO-ENCONTRADOS ${nombre}: ok=${r.ok} (${r.nombre} / ${r.tipoNombre} · ${r.url}) antes=${antes.texto} clusters=${clAntes} · despues=${despues.texto} (${t}ms) clusters=${clDespues} · tras desmarcar=${tras.texto}`);
  await ctx.close();
}

// ---------------- Smoke corto (con teclado en Mi progreso)
async function smoke(nombre) {
  const r = { pasos: [] };
  const ctx = await browser.newContext({ ...CFG[nombre], acceptDownloads: true });
  const page = await ctx.newPage();
  const b = bucket();
  attach(page, b, `${nombre}-smoke`);
  const paso = async (k, fn) => {
    try {
      const n = await fn();
      r.pasos.push(`${k}:OK ${n ?? ""}`.trim());
      console.log(`SMOKE ${nombre} ${k}: OK ${n ?? ""}`);
    } catch (e) {
      r.pasos.push(`${k}:FALLA ${String(e.message).split("\n")[0].slice(0, 160)}`);
      console.log(`SMOKE ${nombre} ${k}: FALLA ${String(e.message).split("\n")[0].slice(0, 160)}`);
    }
  };
  let exportado = "";
  await paso("home", async () => {
    await page.goto(BASE + "/", { waitUntil: "load" });
    await page.waitForSelector("h1");
    return (await page.locator("h1").innerText()).slice(0, 40);
  });
  await paso("mapa", async () => {
    const t0 = Date.now();
    await page.getByRole("link", { name: /abrir el mapa interactivo/i }).click();
    await page.waitForURL(/\/mapa\/$/);
    await esperarMapa(page);
    return `${Date.now() - t0}ms`;
  });
  await page.screenshot({ path: path.join(EVID, `reqa-${nombre}-smoke-mapa.png`) });
  await paso("buscar", async () => {
    await page.locator("#buscador-mapa").fill("cajero");
    await page.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
    return `${await page.locator(".buscador-resultados li").count()} resultados`;
  });
  await paso("ficha", async () => {
    await page.locator(".buscador-resultados li button").first().click();
    await page.waitForSelector(".ficha h2", { timeout: 20000 });
    return `${(await page.locator(".ficha h2").innerText()).trim()} · ${(await page.locator(".ficha-tipo").innerText()).trim()}`;
  });
  await paso("marcar", async () => {
    await page.getByRole("button", { name: /marcar encontrado/i }).click();
    await page.waitForFunction(() => /✓\s*Encontrado/.test(document.querySelectorAll(".ficha-acciones button")[0]?.textContent || ""), null, { timeout: 8000 });
    return (await page.locator(".ficha-acciones button").first().innerText()).trim();
  });
  await page.screenshot({ path: path.join(EVID, `reqa-${nombre}-smoke-ficha-marcada.png`) });
  await paso("recargar-sigue-marcado", async () => {
    const t0 = Date.now();
    await page.reload({ waitUntil: "load" });
    await page.waitForSelector(".leaflet-container", { timeout: 60000 });
    await page.waitForSelector(".ficha h2", { timeout: 30000 });
    await page.waitForTimeout(400);
    const btn = (await page.locator(".ficha-acciones button").first().innerText()).trim();
    if (!/✓/.test(btn)) throw new Error(`botón tras recarga="${btn}"`);
    return `${btn} en ${Date.now() - t0}ms (url ${new URL(page.url()).search})`;
  });
  await page.screenshot({ path: path.join(EVID, `reqa-${nombre}-smoke-tras-recarga.png`) });
  await paso("volver-lista", async () => {
    await page.getByRole("button", { name: /volver a la lista/i }).click();
    await page.waitForSelector(".kind-fila", { timeout: 15000 });
    return await page.evaluate(() => document.querySelector(".progreso-texto")?.textContent?.trim().replace(/\s+/g, " "));
  });
  await paso("mi-progreso-teclado", async () => {
    const btn = page.getByRole("button", { name: /mi progreso/i });
    await btn.focus();
    const activoAntes = await page.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 30));
    await page.keyboard.press("Enter");
    await page.waitForSelector(".modal", { timeout: 8000 });
    await page.waitForTimeout(250);
    const focoDentro = await page.evaluate(() => {
      const m = document.querySelector(".modal");
      const a = document.activeElement;
      return { dentro: m.contains(a), el: a ? a.tagName + ":" + (a.textContent || "").trim().slice(0, 25) : null };
    });
    await page.keyboard.press("Escape");
    await page.waitForSelector(".modal", { state: "detached", timeout: 8000 });
    await page.waitForTimeout(250);
    const focoVuelve = await page.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 30));
    const r2 = { activoAntes, focoDentro, focoVuelve };
    r.teclado = r2;
    if (!focoDentro.dentro) throw new Error("el foco no entró al modal: " + JSON.stringify(r2));
    if (!/mi progreso/i.test(focoVuelve || "")) throw new Error("el foco no volvió al botón: " + JSON.stringify(r2));
    return JSON.stringify(r2);
  });
  await page.screenshot({ path: path.join(EVID, `reqa-${nombre}-smoke-tras-escape.png`) });
  await paso("exportar-json", async () => {
    await page.getByRole("button", { name: /mi progreso/i }).click();
    await page.waitForSelector(".modal", { timeout: 8000 });
    const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 20000 }), page.getByRole("button", { name: /exportar archivo/i }).click()]);
    exportado = path.join(EVID, `gtall6-progreso-${nombre}-reqa.json`);
    await dl.saveAs(exportado);
    const j = JSON.parse(fs.readFileSync(exportado, "utf-8"));
    const claves = Object.keys(j.puntos || {});
    await page.screenshot({ path: path.join(EVID, `reqa-${nombre}-smoke-export.png`) });
    await page.keyboard.press("Escape");
    return `${dl.suggestedFilename()} app=${j.app} v=${j.version} puntos=${JSON.stringify(claves)} ${JSON.stringify(j.puntos[claves[0]])}`;
  });
  r.consola = b;
  out.smoke[nombre] = r;
  await ctx.close();
}

const fase = async (nombreF, fn) => {
  try {
    await fn();
  } catch (e) {
    out.erroresFase = out.erroresFase || [];
    out.erroresFase.push(nombreF + ": " + String(e.message).split(/\n/)[0].slice(0, 200));
    console.log("FASE FAIL", nombreF, String(e.message).split(/\n/)[0].slice(0, 200));
  }
};
await fase("d1-escritorio", () => d1("escritorio"));
await fase("d1-movil", () => d1("movil"));
await fase("d2", () => d2());
await fase("d3-escritorio", () => d3("escritorio", 5));
await fase("d3-movil", () => d3("movil", 5));
await fase("solo-escritorio", () => soloNoEncontrados("escritorio"));
await fase("solo-movil", () => soloNoEncontrados("movil"));
await fase("smoke-escritorio", () => smoke("escritorio"));
await fase("smoke-movil", () => smoke("movil"));

out.buildFin = buildSig();
out.buildIgual = out.build.sha === out.buildFin.sha;
fs.writeFileSync(path.join(EVID, "reqa-resultados.json"), JSON.stringify(out, null, 2));
console.log("build", JSON.stringify(out.build), "igual=", out.buildIgual);
console.log("consola global:", JSON.stringify(out.consola));
await browser.close();
console.log("listo → evidencia/T08/reqa-resultados.json");
