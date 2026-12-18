// QA real T08 — GTAll6 · Morty · recorre la app con Playwright Chromium en escritorio (1280x800) y móvil (375x812)
// Uso: node evidencia/T08/qa-t08.mjs   (desde C:/HelixCore/projects/equipo/gta6)
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

function buildSig() {
  const out = path.resolve("out");
  const h = crypto.createHash("sha256");
  const files = ["mapa/index.html", "index.html", "sw.js"];
  const meta = {};
  for (const f of files) {
    const p = path.join(out, f);
    if (fs.existsSync(p)) {
      const st = fs.statSync(p);
      h.update(fs.readFileSync(p));
      meta[f] = { mtime: st.mtime.toISOString(), size: st.size };
    }
  }
  const chunksDir = path.join(out, "_next", "static", "chunks");
  let chunks = [];
  try {
    chunks = fs.readdirSync(chunksDir).filter((f) => f.endsWith(".js")).sort();
    for (const c of chunks) h.update(c);
  } catch {}
  meta.chunks = chunks.length;
  meta.ultimoChunkMtime = chunks.length
    ? fs
        .readdirSync(chunksDir)
        .filter((f) => f.endsWith(".js"))
        .map((f) => fs.statSync(path.join(chunksDir, f)).mtimeMs)
        .sort((a, b) => b - a)[0]
    : null;
  meta.ultimoChunkMtime = meta.ultimoChunkMtime ? new Date(meta.ultimoChunkMtime).toISOString() : null;
  return { sha256_12: h.digest("hex").slice(0, 12), ...meta };
}

const BASE = process.env.QA_BASE || "http://127.0.0.1:3100";
const EVID = path.resolve("evidencia/T08");
fs.mkdirSync(EVID, { recursive: true });

const LOGIN_RE = /iniciar\s+sesi[oó]n|crear\s+(tu\s+)?cuenta|reg[ií]strate|registrarse|sign\s+in|sign\s+up|log\s+in|contrase[ñn]a|password|mi\s+cuenta/gi;

const ts = () => new Date().toISOString().slice(11, 23);

function initLongtasks() {
  window.__lt = [];
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__lt.push({ s: Math.round(e.startTime), d: Math.round(e.duration) });
    }).observe({ entryTypes: ["longtask"] });
  } catch {}
}

async function longtasks(page) {
  try {
    const lt = await page.evaluate(() => (window.__lt || []).splice(0));
    const total = lt.reduce((a, b) => a + b.d, 0);
    const max = lt.reduce((a, b) => Math.max(a, b.d), 0);
    return { n: lt.length, totalMs: total, maxMs: max };
  } catch {
    return { n: 0, totalMs: 0, maxMs: 0 };
  }
}

async function probe(page) {
  return page.evaluate(() => {
    const sels = [
      ".panel",
      ".panel-asa",
      ".panel-titulo h1",
      ".panel-credito",
      "#buscador-mapa",
      ".panel-cuerpo",
      ".leaflet-control-zoom",
      ".leaflet-control-attribution",
      ".mapa-lienzo",
      ".buscador-resultados",
      ".ficha",
      "#nota-punto",
      ".ficha-acciones",
    ];
    const out = { vw: innerWidth, vh: innerHeight, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
    for (const s of sels) {
      const el = document.querySelector(s);
      if (!el) {
        out[s] = null;
        continue;
      }
      const r = el.getBoundingClientRect();
      const inVp = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      const cx = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1);
      const cy = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 1);
      const hit = document.elementFromPoint(cx, cy);
      let hitDesc = null;
      if (hit) {
        if (el.contains(hit)) hitDesc = "self";
        else hitDesc = `${hit.tagName.toLowerCase()}.${String(hit.className || "").toString().slice(0, 40)}`;
      }
      out[s] = {
        top: Math.round(r.top),
        bottom: Math.round(r.bottom),
        left: Math.round(r.left),
        right: Math.round(r.right),
        w: Math.round(r.width),
        h: Math.round(r.height),
        inVp,
        centerHit: hitDesc,
        // porción visible dentro del viewport
        visibleH: Math.round(Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0))),
      };
    }
    return out;
  });
}

async function clusterSum(page) {
  return page.evaluate(() => {
    const labels = [...document.querySelectorAll(".cluster-icono span")].map((s) => s.textContent || "");
    const nums = labels.map((t) => Number(String(t).replace(/[^\d]/g, "")) || 0);
    return { n: labels.length, labels, sum: nums.reduce((a, b) => a + b, 0) };
  });
}

async function overflow(page) {
  return page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
    bw: document.body ? document.body.scrollWidth : 0,
    iw: innerWidth,
    ih: innerHeight,
    sh: document.documentElement.scrollHeight,
  }));
}

async function loginScan(page) {
  return page.evaluate((reSrc) => {
    const re = new RegExp(reSrc, "gi");
    const txt = document.body.innerText || "";
    const found = [...new Set(txt.match(re) || [])];
    const pw = document.querySelectorAll('input[type="password"]').length;
    const forms = document.querySelectorAll("form").length;
    const clickables = [...document.querySelectorAll("a,button")]
      .map((e) => (e.textContent || "").trim())
      .filter((t) => new RegExp(reSrc, "i").test(t));
    return { found, pw, forms, clickables };
  }, LOGIN_RE.source);
}

function attach(page, state) {
  page.on("console", (m) => {
    const t = m.type();
    if (t === "error" || t === "warning") state.console.push({ step: state.step, tipo: t, texto: m.text().slice(0, 300), url: (m.location().url || "").slice(0, 200) });
  });
  page.on("pageerror", (e) => state.pageerrors.push({ step: state.step, texto: String(e.message).slice(0, 300) }));
  page.on("response", (r) => {
    if (r.status() >= 400) state.http.push({ step: state.step, status: r.status(), url: r.url().replace(BASE, "").slice(0, 200), tipo: r.request().resourceType() });
  });
  page.on("requestfailed", (r) => {
    const f = r.failure();
    state.failed.push({ step: state.step, url: r.url().replace(BASE, "").slice(0, 200), error: f ? f.errorText : "?" });
  });
  page.on("dialog", async (d) => {
    state.dialogs.push({ step: state.step, tipo: d.type(), mensaje: d.message() });
    try {
      await d.accept();
    } catch {}
  });
  page.on("requestfinished", async (r) => {
    try {
      const s = await r.sizes();
      state.bytesByStep[state.step] = (state.bytesByStep[state.step] || 0) + s.responseBodySize;
      state.reqByStep[state.step] = (state.reqByStep[state.step] || 0) + 1;
      if (/\/datos\/puntos\//.test(r.url())) state.puntosReqByStep[state.step] = (state.puntosReqByStep[state.step] || 0) + 1;
    } catch {}
  });
}

// espera hasta que el mapa quede estable: chip correcto, sin "Cargando" y suma de clusters sin cambiar durante ~2s
async function esperarEstable(page, chipRe, maxMs = 90000) {
  const t0 = Date.now();
  let last = -1;
  let estable = 0;
  let samples = 0;
  while (Date.now() - t0 < maxMs) {
    const cs = await clusterSum(page);
    let chip = "";
    let cargando = false;
    try {
      const r = await page.evaluate(() => ({
        chip: [...document.querySelectorAll(".chip")].map((c) => c.textContent || "").find((t) => /Mostrando/.test(t)) || "",
        cargando: [...document.querySelectorAll(".chip")].some((c) => /Cargando/i.test(c)),
      }));
      chip = r.chip;
      cargando = r.cargando;
    } catch {}
    samples += 1;
    if (cs.sum === last && !cargando && chipRe.test(chip)) estable += 1;
    else estable = 0;
    last = cs.sum;
    if (estable >= 6) return { ok: true, sum: cs.sum, n: cs.n, chip, ms: Date.now() - t0, samples };
    await page.waitForTimeout(400);
  }
  const cs = await clusterSum(page);
  return { ok: false, sum: cs.sum, n: cs.n, chip: "", ms: Date.now() - t0, samples };
}

function makeClock() {
  const t = {};
  return {
    mark(k) {
      t[k] = Date.now();
    },
    ms(k) {
      return t[k] ? Date.now() - t[k] : null;
    },
    since(k, t0) {
      return Date.now() - t0;
    },
  };
}

async function gotoMapaYEsperar(page, url = "/mapa/", timeout = 90000) {
  await page.goto(BASE + url, { waitUntil: "load" });
  await page.waitForSelector(".leaflet-container", { timeout });
  await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout });
  await page.waitForFunction(
    () => {
      const txt = document.querySelector(".panel-cuerpo")?.textContent || "";
      const canvas = document.querySelector(".mapa-lienzo canvas");
      const chips = [...document.querySelectorAll(".chip")].map((c) => c.textContent || "");
      const cargando = chips.some((c) => /Cargando/i.test(c));
      const clusters = document.querySelectorAll(".cluster-icono").length;
      return Boolean(canvas) && /Mostrando/i.test(txt) && !cargando && clusters > 0;
    },
    null,
    { timeout },
  );
  await page.waitForTimeout(150);
}

// ------------------------------------------------------------------ ESCRITORIO
async function flujoEscritorio(browser) {
  const pref = "escritorio";
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    acceptDownloads: true,
    serviceWorkers: "allow",
  });
  await context.addInitScript(initLongtasks);
  const page = await context.newPage();
  const state = { pref, vista: "1280x800", step: 0, console: [], pageerrors: [], http: [], failed: [], dialogs: [], bytesByStep: {}, reqByStep: {}, puntosReqByStep: {}, pasos: [], obs: {} };
  attach(page, state);

  let n = 0;
  async function paso(slug, titulo, fn, opts = {}) {
    n += 1;
    state.step = n;
    const t0 = Date.now();
    const lt0 = await longtasks(page);
    const r = { n, slug, titulo, estado: "PASA", ms: null, notas: "", captura: null, lt: null, error: null };
    try {
      const out = await fn();
      if (out && typeof out === "object") {
        r.notas = out.notas ?? "";
        if (out.obs) Object.assign(state.obs, out.obs);
        if (out.estado) r.estado = out.estado;
      } else if (typeof out === "string") r.notas = out;
    } catch (e) {
      r.estado = "FALLA";
      r.error = String(e.message || e).split("\n")[0].slice(0, 300);
    }
    r.ms = Date.now() - t0;
    const lt = await longtasks(page);
    r.lt = { n: lt.n, totalMs: lt.totalMs, maxMs: lt.maxMs };
    const file = `${pref}-${String(n).padStart(2, "0")}-${slug}.png`;
    try {
      await page.screenshot({ path: path.join(EVID, file), fullPage: Boolean(opts.fullPage) });
      r.captura = file;
    } catch (e) {
      r.captura = null;
      r.capturaError = String(e.message).slice(0, 120);
    }
    state.pasos.push(r);
    console.log(`[${pref}] ${r.estado} ${String(n).padStart(2, "0")} ${slug} (${r.ms} ms) ${r.notas}${r.error ? " :: " + r.error : ""}`);
    return r;
  }

  const clock = makeClock();
  let nombrePunto = "";
  let exportPath = "";

  await paso("home", "Home carga", async () => {
    const t0 = Date.now();
    await page.goto(BASE + "/", { waitUntil: "load" });
    const cargaMs = Date.now() - t0;
    await page.waitForSelector("h1");
    const h1 = (await page.locator("h1").innerText()).trim();
    const ov = await overflow(page);
    const scan = await loginScan(page);
    await page.waitForTimeout(200);
    return {
      notas: `h1="${h1.slice(0, 60)}" · carga=${cargaMs}ms · scrollW=${ov.sw}/${ov.cw} · patrones login=${JSON.stringify(scan.found)} · pw=${scan.pw} · forms=${scan.forms}`,
      obs: { homeH1: h1, homeCargaMs: cargaMs, homeOverflow: ov },
    };
  });

  await paso("home-clic-mapa", "Clic en 'Abrir el mapa interactivo'", async () => {
    const t0 = Date.now();
    clock.mark("t0");
    await page.getByRole("link", { name: /abrir el mapa interactivo/i }).click();
    await page.waitForURL(/\/mapa\/$/, { timeout: 30000 });
    await page.waitForSelector(".leaflet-container", { timeout: 60000 });
    return { notas: `URL=${page.url().replace(BASE, "")} · nav=${Date.now() - t0}ms` };
  });

  await paso("mapa-carga", "Mapa listo: canvas Leaflet, panel con categorías, clusters", async () => {
    await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 60000 });
    await page.waitForFunction(
      () => {
        const canvas = document.querySelector(".mapa-lienzo canvas");
        const chips = [...document.querySelectorAll(".chip")].map((c) => c.textContent || "");
        return Boolean(canvas) && !chips.some((c) => /Cargando/i.test(c)) && document.querySelectorAll(".cluster-icono").length > 0;
      },
      null,
      { timeout: 60000 },
    );
    const tListo = Date.now() - clock.mark("t0");
    const info = await page.evaluate(() => ({
      canvas: document.querySelectorAll(".mapa-lienzo canvas").length,
      kinds: document.querySelectorAll(".kind-fila").length,
      activos: document.querySelectorAll(".kind-fila:not(.apagado)").length,
      clusters: [...document.querySelectorAll(".cluster-icono span")].map((s) => s.textContent),
      mostrando: [...document.querySelectorAll(".chip")].map((c) => (c.textContent || "").trim()).filter((t) => /Mostrando|Cargando/.test(t)),
      titulo: document.querySelector(".panel-titulo h1")?.textContent,
      asa: document.querySelector(".panel-asa")?.textContent,
      asaDisplay: getComputedStyle(document.querySelector(".panel-asa")).display,
    }));
    const cs = await clusterSum(page);
    const ov = await overflow(page);
    await page.waitForTimeout(200);
    return {
      notas: `desde clic=${tListo}ms · canvas=${info.canvas} · categorías=${info.kinds} (activas ${info.activos}) · ${info.mostrando.join(" | ")} · clusters=${info.labelsText || cs.labels.join(",")} suma=${cs.sum} · asa="${info.asa}" (display ${info.asaDisplay}) · scrollW=${ov.sw}/${ov.cw}`,
      obs: { mapaDesdeClicMs: tListo, mapaInfo: { ...info, clusters: cs }, mapaBytes: state.bytesByStep[state.step] || 0, mapaReqs: state.reqByStep[state.step] || 0 },
    };
  });

  let scanMapa = {};
  await paso("sin-login", "Sin login: barrido de textos de cuenta en /mapa/", async () => {
    scanMapa = await loginScan(page);
    return { notas: `patrones=${JSON.stringify(scanMapa.found)} · clickables=${JSON.stringify(scanMapa.clickables)} · pw=${scanMapa.pw} · forms=${scanMapa.forms}`, obs: { scanMapa } };
  });

  await paso("buscar-cajero", "Buscar 'cajero' en el buscador", async () => {
    const t0 = Date.now();
    await page.locator("#buscador-mapa").fill("cajero");
    await page.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
    const msResultados = Date.now() - t0;
    const items = await page.evaluate(() => [...document.querySelectorAll(".buscador-resultados li button")].slice(0, 4).map((b) => b.textContent.trim().replace(/\s+/g, " ")));
    const count = await page.locator(".buscador-resultados li").count();
    return { notas: `resultados=${count} en ${msResultados}ms · primeros: ${items.map((i) => `"${i}"`).join(" / ")}`, obs: { buscarMs: msResultados, resCount: count, resTop: items } };
  });

  await paso("abrir-resultado", "Abrir el primer resultado → ficha", async () => {
    const t0 = Date.now();
    await page.locator(".buscador-resultados li button").first().click();
    await page.waitForSelector(".ficha h2", { timeout: 20000 });
    const msFicha = Date.now() - t0;
    await page.waitForTimeout(300);
    const f = await page.evaluate(() => ({
      nombre: document.querySelector(".ficha h2")?.textContent?.trim(),
      tipo: document.querySelector(".ficha-tipo")?.textContent?.trim(),
      zona: document.querySelector(".ficha-zona")?.textContent?.trim(),
      desc: document.querySelector(".ficha-desc")?.textContent?.trim() || "(sin descripción)",
      fuente: document.querySelector(".ficha-fuente")?.textContent?.trim().replace(/\s+/g, " "),
      url: location.pathname + location.search,
      botones: [...document.querySelectorAll(".ficha-acciones button")].map((b) => b.textContent.trim()),
      tieneTextarea: Boolean(document.querySelector("#nota-punto")),
    }));
    nombrePunto = f.nombre;
    const pb = await probe(page);
    return {
      notas: `ficha="${f.nombre}" en ${msFicha}ms · tipo="${f.tipo}" · zona="${f.zona}" · desc="${f.desc.slice(0, 50)}" · botones=${JSON.stringify(f.botones)} · url=${f.url} · ficha.top=${pb[".ficha"]?.top} bottom=${pb[".ficha"]?.bottom} textarea.inVp=${pb["#nota-punto"]?.inVp}`,
      obs: { ficha: f, fichaMs: msFicha },
    };
  });

  await paso("marcar-encontrado", "Marcar encontrado", async () => {
    const t0 = Date.now();
    await page.getByRole("button", { name: /marcar encontrado/i }).click();
    await page.waitForSelector('button:has-text("Encontrado")', { timeout: 10000 });
    const ms = Date.now() - t0;
    const ls = await page.evaluate(() => localStorage.getItem("gtall6-progreso"));
    const boton = await page.locator(".ficha-acciones button").first().innerText();
    let puntos = null;
    try {
      const st = JSON.parse(ls);
      puntos = st.state?.puntos ?? st.puntos;
    } catch {}
    return { notas: `botón="${boton.trim()}" en ${ms}ms · localStorage puntos=${JSON.stringify(puntos)}`, obs: { lsTrasMarcar: ls } };
  });

  await paso("recargar", "Recargar /mapa/ (?p= en URL)", async () => {
    const t0 = Date.now();
    await page.reload({ waitUntil: "load" });
    await page.waitForSelector(".leaflet-container", { timeout: 60000 });
    await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 60000 });
    const ms = Date.now() - t0;
    await page.waitForTimeout(500);
    const s = await page.evaluate(() => ({
      url: location.pathname + location.search,
      fichaAbierta: Boolean(document.querySelector(".ficha h2")),
      fichaNombre: document.querySelector(".ficha h2")?.textContent?.trim() || null,
      progresoTexto: document.querySelector(".progreso-texto")?.textContent?.trim().replace(/\s+/g, " ") || null,
      ls: localStorage.getItem("gtall6-progreso"),
    }));
    await page.waitForTimeout(300);
    return { notas: `recarga+listo=${ms}ms · url=${s.url} · ficha auto-abierta=${s.fichaAbierta}${s.fichaAbierta ? ` ("${s.fichaNombre}")` : ""} · progreso="${s.progresoTexto}"`, obs: { trasRecarga: s } };
  });

  await paso("rebuscar-marcado", "Buscar de nuevo y comprobar que sigue marcado", async () => {
    await page.locator("#buscador-mapa").fill(nombrePunto);
    await page.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
    await page.locator(".buscador-resultados li button").first().click();
    await page.waitForSelector(".ficha h2", { timeout: 20000 });
    await page.waitForTimeout(300);
    const nombre = (await page.locator(".ficha h2").innerText()).trim();
    if (nombre !== nombrePunto) throw new Error(`ficha distinta: "${nombre}" vs "${nombrePunto}"`);
    const btn = await page.locator(".ficha-acciones button").first().innerText();
    const ok = /encontrado/i.test(btn) && /✓/.test(btn);
    return { estado: ok ? "PASA" : "FALLA", notas: `ficha="${nombre}" · botón="${btn.trim()}" · url=${new URL(page.url()).search}` };
  });

  await paso("favorito", "Marcar favorito", async () => {
    await page.getByRole("button", { name: /favorito/i }).click();
    await page.waitForFunction(() => /★\s*Favorito/.test(document.querySelectorAll(".ficha-acciones button")[1]?.textContent || ""), null, { timeout: 8000 });
    const b = await page.locator(".ficha-acciones button").nth(1).innerText();
    const ls = await page.evaluate(() => localStorage.getItem("gtall6-progreso"));
    return { notas: `botón="${b.trim()}" · ls=${ls}` };
  });

  await paso("nota", "Escribir nota", async () => {
    const nota = "nota QA T08: revisar en la próxima sesión ✓";
    await page.locator("#nota-punto").fill(nota);
    await page.waitForTimeout(400);
    const val = await page.locator("#nota-punto").inputValue();
    const ls = await page.evaluate(() => localStorage.getItem("gtall6-progreso"));
    return { estado: val === nota ? "PASA" : "FALLA", notas: `valor="${val.slice(0, 30)}" · ls=${ls}`, obs: { lsTrasNota: ls } };
  });

  await paso("recargar-favorito-nota", "Recargar y comprobar favorito + nota tras buscar de nuevo", async () => {
    await page.reload({ waitUntil: "load" });
    await page.waitForSelector(".leaflet-container", { timeout: 60000 });
    await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 60000 });
    await page.locator("#buscador-mapa").fill(nombrePunto);
    await page.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
    await page.locator(".buscador-resultados li button").first().click();
    await page.waitForSelector(".ficha h2", { timeout: 20000 });
    await page.waitForTimeout(400);
    const b2 = (await page.locator(".ficha-acciones button").nth(1).innerText()).trim();
    const nota = await page.locator("#nota-punto").inputValue();
    const ok = /★/.test(b2) && nota.startsWith("nota QA T08");
    return { estado: ok ? "PASA" : "FALLA", notas: `favorito="${b2}" · nota="${nota}"` };
  });

  await paso("volver-lista", "Volver a la lista de categorías", async () => {
    await page.getByRole("button", { name: /volver a la lista/i }).click();
    await page.waitForSelector(".kind-fila", { timeout: 15000 });
    await page.waitForTimeout(200);
    const s = await page.evaluate(() => ({
      kinds: document.querySelectorAll(".kind-fila").length,
      activos: document.querySelectorAll(".kind-fila:not(.apagado)").length,
      progreso: document.querySelector(".progreso-texto")?.textContent?.trim().replace(/\s+/g, " "),
      barra: document.querySelector(".progreso-barra span")?.getAttribute("style"),
      url: location.pathname + location.search,
      miProgreso: [...document.querySelectorAll(".panel-acciones button")].map((b) => b.textContent.trim()).find((t) => /Mi progreso/.test(t)),
    }));
    return { notas: `categorías=${s.kinds} activas=${s.activos} · progreso="${s.progreso}" · barra=${s.barra} · botón="${s.miProgreso}" · url=${s.url}`, obs: { trasVolver: s } };
  });

  let act = {};
  await paso("activar-todas", "Filtros: 'Activar todas' (tiempo y respuesta de la UI)", async () => {
    await longtasks(page);
    const t0 = Date.now();
    await page.getByRole("button", { name: "Activar todas", exact: true }).click();
    // mientras carga: medir latencia de la UI (evaluate responde cuando el hilo principal está libre)
    let maxLag = 0;
    let tEtiqueta = null;
    let tListo = null;
    let lagSamples = [];
    for (let i = 0; i < 400; i++) {
      const l0 = Date.now();
      let r;
      try {
        r = await page.evaluate(() => {
          const chip = [...document.querySelectorAll(".chip")].map((c) => c.textContent || "").find((t) => /Mostrando/.test(t)) || "";
          const cargando = [...document.querySelectorAll(".chip")].some((c) => /Cargando/i.test(c));
          return { chip, cargando, clusters: document.querySelectorAll(".cluster-icono").length };
        });
      } catch (e) {
        r = { error: String(e.message).slice(0, 80) };
      }
      const lag = Date.now() - l0;
      lagSamples.push(lag);
      if (lag > maxLag) maxLag = lag;
      if (!tEtiqueta && r.chip && /9\.305/.test(r.chip)) tEtiqueta = Date.now() - t0;
      if (tEtiqueta && r.cargando === false && r.clusters > 0) {
        tListo = Date.now() - t0;
        break;
      }
      await page.waitForTimeout(60);
    }
    const est = await esperarEstable(page, /9\.305/);
    const tEstable = Date.now() - t0;
    const lt = await longtasks(page);
    const fin = await page.evaluate(() => ({
      chip: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).filter((t) => /Mostrando|Cargando/.test(t)),
      activos: document.querySelectorAll(".kind-fila:not(.apagado)").length,
    }));
    const cs = { n: est.n, sum: est.sum };
    const reqs = state.puntosReqByStep[state.step] || 0;
    return {
      notas: `etiqueta 9.305 a los ${tEtiqueta ?? "?"}ms · 1er aviso sin 'Cargando' a los ${tListo ?? "?"}ms · ESTABLE (suma de clusters sin cambiar ~2s) a los ${tEstable}ms · latencia máx. UI=${maxLag}ms · longtasks=${lt.n} (total ${lt.totalMs}ms, máx ${lt.maxMs}ms) · activas=${fin.activos} · clusters=${cs.n} suma=${cs.sum} (esperado 9305) · ficheros de puntos pedidos=${reqs} · chip="${fin.chip.join(" | ")}"`,
      obs: { activarTodas: { tEtiqueta, tListo, tEstable, maxLag, lt, clusters: cs.n, suma: cs.sum, reqs, chip: fin.chip } },
    };
  });

  await paso("desactivar-todas", "Filtros: 'Desactivar todas'", async () => {
    await longtasks(page);
    const t0 = Date.now();
    await page.getByRole("button", { name: "Desactivar todas", exact: true }).click();
    let t0chips = null;
    let maxLag = 0;
    for (let i = 0; i < 200; i++) {
      const l0 = Date.now();
      let r;
      try {
        r = await page.evaluate(() => {
          const chip = [...document.querySelectorAll(".chip")].map((c) => c.textContent || "").find((t) => /Mostrando/.test(t)) || "";
          return { chip, clusters: document.querySelectorAll(".cluster-icono").length };
        });
      } catch (e) {
        r = {};
      }
      const lag = Date.now() - l0;
      if (lag > maxLag) maxLag = lag;
      if (r.chip && /0\s*puntos/.test(r.chip) && r.clusters === 0) {
        t0chips = Date.now() - t0;
        break;
      }
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(300);
    const lt = await longtasks(page);
    const fin = await page.evaluate(() => ({
      chip: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).find((t) => /Mostrando/.test(t)),
      activos: document.querySelectorAll(".kind-fila:not(.apagado)").length,
      clusters: document.querySelectorAll(".cluster-icono").length,
    }));
    return {
      notas: `chip "0 puntos" + clusters=0 a los ${t0chips ?? "?"}ms · latencia máx UI=${maxLag}ms · longtasks=${lt.n} (total ${lt.totalMs}ms, máx ${lt.maxMs}ms) · chip="${fin.chip}" · activas=${fin.activos}`,
      obs: { desactivarTodas: { tListo: t0chips, maxLag, lt, chip: fin.chip } },
    };
  });

  await paso("solo-categoria", "Filtro 'Solo' de una categoría (Tiendas y servicios, 559)", async () => {
    const fila = page.locator(".kind-fila", { hasText: "Tiendas y servicios" });
    await fila.scrollIntoViewIfNeeded();
    await fila.locator(".kind-boton").click();
    await page.waitForFunction(() => /Mostrando\s*559/.test(document.querySelector(".panel-cuerpo")?.textContent || ""), null, { timeout: 20000 });
    await page.waitForFunction(() => ![...document.querySelectorAll(".chip")].some((c) => /Cargando/i.test(c)), null, { timeout: 20000 });
    const t0 = Date.now();
    await fila.locator(".kind-solo").click();
    await page.waitForTimeout(400);
    const msSolo = Date.now() - t0;
    const s = await page.evaluate(() => ({
      chip: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).find((t) => /Mostrando/.test(t)),
      activos: [...document.querySelectorAll(".kind-fila:not(.apagado) .kind-nombre")].map((e) => e.textContent.trim()),
      soloBtn: document.querySelectorAll(".kind-solo").length,
    }));
    const cs = await clusterSum(page);
    return {
      notas: `tras 'Solo': chip="${s.chip}" · categorías activas=${JSON.stringify(s.activos)} (${s.activos.length}) · botones 'Solo' visibles=${s.soloBtn} · clusters=${cs.n} suma=${cs.sum} · ${msSolo}ms`,
      obs: { solo: { chip: s.chip, activos: s.activos, suma: cs.sum, n: cs.n } },
    };
  });

  await paso("solo-no-encontrados", "Checkbox 'Solo no encontrados' con un punto ya marcado", async () => {
    const antes = await clusterSum(page);
    const cb = page.locator('label.chip:has-text("Solo no encontrados") input[type="checkbox"]');
    await cb.check();
    // esperar cambio en los clusters
    let despues = antes;
    let tCambio = null;
    const t0 = Date.now();
    for (let i = 0; i < 40; i++) {
      despues = await clusterSum(page);
      if (despues.sum !== antes.sum) {
        tCambio = Date.now() - t0;
        break;
      }
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(300);
    const chip = await page.evaluate(() => [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).find((t) => /Mostrando/.test(t)));
    await cb.uncheck();
    await page.waitForTimeout(500);
    const tras = await clusterSum(page);
    const excluido = despues.sum === antes.sum - 1;
    return {
      estado: excluido ? "PASA" : "FALLA",
      notas: `clusters sum antes=${antes.sum} (${antes.n} clusters) · con filtro=${despues.sum} (${despues.n}) en ${tCambio ?? "?"}ms · al desmarcar=${tras.sum} · chip="${chip}" · excluido el marcado=${excluido}`,
      obs: { soloNoEncontrados: { antes, despues, tras, tCambio, chip } },
    };
  });

  await paso("modal-progreso", "Abrir 'Mi progreso'", async () => {
    await page.getByRole("button", { name: /mi progreso/i }).click();
    await page.waitForSelector(".modal", { timeout: 10000 });
    const t = await page.locator(".modal").innerText();
    const scan = await loginScan(page);
    return { notas: `modal="${t.replace(/\s+/g, " ").slice(0, 220)}" · patrones login en modal=${JSON.stringify(scan.found)}` };
  });

  await paso("exportar", "Exportar archivo (gtall6-progreso.json)", async () => {
    const t0 = Date.now();
    const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 20000 }), page.getByRole("button", { name: /exportar archivo/i }).click()]);
    const ms = Date.now() - t0;
    const nombre = dl.suggestedFilename();
    exportPath = path.join(EVID, `gtall6-progreso-${pref}.json`);
    await dl.saveAs(exportPath);
    const raw = fs.readFileSync(exportPath, "utf-8");
    let val = { ok: false };
    try {
      const j = JSON.parse(raw);
      const clave = Object.keys(j.puntos || {})[0];
      val = { ok: j.app === "gtall6" && j.version === 1 && Boolean(clave), clave, entrada: clave ? j.puntos[clave] : null, n: Object.keys(j.puntos || {}).length, exportado: j.exportado };
    } catch (e) {
      val = { ok: false, error: String(e.message) };
    }
    await page.waitForTimeout(200);
    const msg = await page.locator(".modal").innerText();
    return {
      estado: val.ok && nombre === "gtall6-progreso.json" ? "PASA" : "FALLA",
      notas: `archivo="${nombre}" en ${ms}ms · validación JSON=${JSON.stringify(val)} · aviso modal contiene 'exportado'=${/exportado/i.test(msg)}`,
      obs: { exportacion: { nombre, val, archivo: exportPath } },
    };
  });

  await paso("borrar-todo", "Borrar todo (confirm aceptado)", async () => {
    const d0 = state.dialogs.length;
    await page.getByRole("button", { name: /borrar todo/i }).click();
    await page.waitForTimeout(600);
    const dlg = state.dialogs.slice(d0);
    const m = await page.locator(".modal").innerText();
    const ls = await page.evaluate(() => localStorage.getItem("gtall6-progreso"));
    const ok = /Progreso borrado/i.test(m) && /0 encontrados/.test(m.replace(/\s+/g, " "));
    return {
      estado: ok ? "PASA" : "FALLA",
      notas: `confirm=${JSON.stringify(dlg)} · modal="${m.replace(/\s+/g, " ").slice(0, 200)}" · ls=${ls}`,
      obs: { borrar: { dialogs: dlg, ls } },
    };
  });

  await paso("importar", "Importar el archivo exportado", async () => {
    const t0 = Date.now();
    await page.locator('.modal input[type="file"]').setInputFiles(exportPath);
    await page.waitForFunction(() => /Importados/i.test(document.querySelector(".modal")?.textContent || ""), null, { timeout: 15000 });
    const ms = Date.now() - t0;
    const m = await page.locator(".modal").innerText();
    const ls = await page.evaluate(() => localStorage.getItem("gtall6-progreso"));
    const ok = /Importados 1 puntos/i.test(m.replace(/\s+/g, " "));
    return { estado: ok ? "PASA" : "FALLA", notas: `aviso="${(m.match(/Importados[^.]*\./) || [""])[0]}" en ${ms}ms · modal="${m.replace(/\s+/g, " ").slice(0, 180)}" · ls=${ls}`, obs: { importar: { ms, ls } } };
  });

  await paso("cerrar-y-recargar", "Cerrar modal y recargar: el progreso importado persiste", async () => {
    await page.getByRole("button", { name: "Cerrar", exact: true }).click();
    await page.waitForSelector(".modal", { state: "detached", timeout: 8000 });
    await page.waitForTimeout(300);
    const antes = await page.evaluate(() => document.querySelector(".progreso-texto")?.textContent?.trim().replace(/\s+/g, " "));
    await page.reload({ waitUntil: "load" });
    await page.waitForSelector(".leaflet-container", { timeout: 60000 });
    await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 60000 });
    await page.waitForTimeout(400);
    const s = await page.evaluate(() => ({
      progreso: document.querySelector(".progreso-texto")?.textContent?.trim().replace(/\s+/g, " "),
      miProgreso: [...document.querySelectorAll(".panel-acciones button")].map((b) => b.textContent.trim()).find((t) => /Mi progreso/.test(t)),
      ficha: Boolean(document.querySelector(".ficha")),
      ls: localStorage.getItem("gtall6-progreso"),
    }));
    const ok = /1 de 9\.305/.test(s.progreso || "");
    return { estado: ok ? "PASA" : "FALLA", notas: `antes="${antes}" · tras recarga="${s.progreso}" · botón="${s.miProgreso}" · ls=${s.ls}`, obs: { trasImportarRecarga: s } };
  });

  await paso("enlace-directo", "Enlace directo /mapa/?p=clothing-001", async () => {
    const t0 = Date.now();
    await gotoMapaYEsperar(page, "/mapa/?p=clothing-001");
    await page.waitForSelector(".ficha h2", { timeout: 20000 });
    const ms = Date.now() - t0;
    await page.waitForTimeout(300);
    const s = await page.evaluate(() => ({
      nombre: document.querySelector(".ficha h2")?.textContent?.trim(),
      tipo: document.querySelector(".ficha-tipo")?.textContent?.trim(),
      zona: document.querySelector(".ficha-zona")?.textContent?.trim(),
      url: location.pathname + location.search,
      fichaTop: Math.round(document.querySelector(".ficha")?.getBoundingClientRect().top || 0),
    }));
    const ok = s.url.includes("p=clothing-001") && Boolean(s.nombre);
    return { estado: ok ? "PASA" : "FALLA", notas: `ficha="${s.nombre}" · tipo="${s.tipo}" · zona="${s.zona}" · url=${s.url} · mapa+ficha listos en ${ms}ms` };
  });

  await paso("nav-guias", "Header → Guías", async () => {
    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("link", { name: "Guías", exact: true }).click();
    await page.waitForURL(/\/guias\/$/, { timeout: 20000 });
    await page.waitForSelector(".lista-piezas .tarjeta h3 a", { timeout: 15000 });
    const n = await page.locator(".lista-piezas .tarjeta h3 a").count();
    const titulos = await page.locator(".lista-piezas .tarjeta h3 a").allInnerTexts();
    const ov = await overflow(page);
    return { notas: `guías=${n} · ${JSON.stringify(titulos)} · scrollW=${ov.sw}/${ov.cw}` };
  });

  await paso("abrir-guia", "Abrir una guía: contenido y fuentes visibles", async () => {
    await page.locator(".lista-piezas .tarjeta h3 a").first().click();
    await page.waitForSelector(".articulo-cabecera h1", { timeout: 20000 });
    await page.waitForSelector("article.prosa h2", { timeout: 15000 });
    const s = await page.evaluate(() => ({
      h1: document.querySelector(".articulo-cabecera h1")?.textContent?.trim(),
      h2s: [...document.querySelectorAll("article.prosa h2")].map((h) => h.textContent.trim()),
      fuentes: [...document.querySelectorAll(".fuentes li a")].map((a) => a.textContent.trim()),
      parrafos: document.querySelectorAll("article.prosa p").length,
      url: location.pathname,
      scrollW: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }));
    const ok = s.h2s.length > 0 && s.fuentes.length > 0 && s.parrafos > 0;
    return { estado: ok ? "PASA" : "FALLA", notas: `h1="${s.h1.slice(0, 50)}" · secciones h2=${s.h2s.length} · párrafos=${s.parrafos} · fuentes=${s.fuentes.length} (${s.fuentes.slice(0, 2).join(" | ")}) · url=${s.url} · scrollW=${s.scrollW}/${s.cw}` };
  });

  await paso("nav-historia", "Header → Historia", async () => {
    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("link", { name: "Historia", exact: true }).click();
    await page.waitForURL(/\/historia\/$/, { timeout: 20000 });
    await page.waitForSelector(".lista-piezas .tarjeta", { timeout: 15000 });
    const n = await page.locator(".lista-piezas .tarjeta").count();
    const t = await page.locator(".lista-piezas .tarjeta h3 a").allInnerTexts();
    return { notas: `piezas=${n} · ${JSON.stringify(t)}` };
  });

  await paso("historia-spoilers", "Abrir la pieza con spoilers: aviso visible", async () => {
    await page.locator(".lista-piezas .tarjeta h3 a").last().click();
    await page.waitForSelector(".aviso-spoiler", { timeout: 20000 });
    const s = await page.evaluate(() => {
      const a = document.querySelector(".aviso-spoiler");
      const r = a.getBoundingClientRect();
      return {
        h1: document.querySelector(".articulo-cabecera h1")?.textContent?.trim(),
        aviso: a.textContent.trim(),
        top: Math.round(r.top),
        visible: r.top >= 0 && r.top < innerHeight && r.height > 0,
        chip: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).join(" | "),
        fuentes: document.querySelectorAll(".fuentes li").length,
      };
    });
    return { estado: s.visible ? "PASA" : "FALLA", notas: `h1="${s.h1.slice(0, 45)}" · aviso (top=${s.top}, visible=${s.visible})="${s.aviso}" · chips="${s.chip}" · fuentes=${s.fuentes}` };
  });

  await paso("nav-acerca", "Header → Acerca", async () => {
    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("link", { name: "Acerca", exact: true }).click();
    await page.waitForURL(/\/acerca\/$/, { timeout: 20000 });
    await page.waitForSelector("main", { timeout: 15000 });
    await page.waitForTimeout(200);
    const s = await page.evaluate(() => ({
      texto: document.querySelector("main").innerText.replace(/\s+/g, " "),
      h1: document.querySelector("main h1")?.textContent?.trim(),
    }));
    const ok = /no está afiliada/i.test(s.texto) && /Open GTA 6 Map/i.test(s.texto);
    const ov = await overflow(page);
    return { estado: ok ? "PASA" : "FALLA", notas: `h1="${s.h1}" · "no está afiliada"=${/no está afiliada/i.test(s.texto)} · "Open GTA 6 Map"=${/Open GTA 6 Map/i.test(s.texto)} · scrollW=${ov.sw}/${ov.cw}` };
  });

  await paso("nav-mapa-vuelta", "Header → Mapa: el mapa sigue funcionando y el progreso sigue", async () => {
    const t0 = Date.now();
    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("link", { name: "Mapa", exact: true }).click();
    await page.waitForURL(/\/mapa\/$/, { timeout: 20000 });
    await page.waitForSelector(".leaflet-container", { timeout: 60000 });
    await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 60000 });
    await page.waitForFunction(() => document.querySelectorAll(".cluster-icono").length > 0, null, { timeout: 30000 });
    const ms = Date.now() - t0;
    const p = await page.evaluate(() => document.querySelector(".progreso-texto")?.textContent?.trim().replace(/\s+/g, " "));
    return { notas: `mapa listo en ${ms}ms desde el clic · progreso="${p}"` };
  });

  state.obs.nombrePunto = nombrePunto;
  state.obs.exportPath = exportPath;
  await context.close();
  return state;
}

// ------------------------------------------------------------------ MÓVIL
async function flujoMovil(browser) {
  const pref = "movil";
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    acceptDownloads: true,
    serviceWorkers: "allow",
  });
  await context.addInitScript(initLongtasks);
  const page = await context.newPage();
  const state = { pref, vista: "375x812", step: 0, console: [], pageerrors: [], http: [], failed: [], dialogs: [], bytesByStep: {}, reqByStep: {}, puntosReqByStep: {}, pasos: [], obs: {} };
  attach(page, state);

  let n = 0;
  async function paso(slug, titulo, fn, opts = {}) {
    n += 1;
    state.step = n;
    const t0 = Date.now();
    const r = { n, slug, titulo, estado: "PASA", ms: null, notas: "", captura: null, error: null };
    try {
      const out = await fn();
      if (out && typeof out === "object") {
        r.notas = out.notas ?? "";
        if (out.obs) Object.assign(state.obs, out.obs);
        if (out.estado) r.estado = out.estado;
      } else if (typeof out === "string") r.notas = out;
    } catch (e) {
      r.estado = "FALLA";
      r.error = String(e.message || e).split("\n")[0].slice(0, 300);
    }
    r.ms = Date.now() - t0;
    const lt = await longtasks(page);
    r.lt = { n: lt.n, totalMs: lt.totalMs, maxMs: lt.maxMs };
    const file = `${pref}-${String(n).padStart(2, "0")}-${slug}.png`;
    try {
      await page.screenshot({ path: path.join(EVID, file), fullPage: Boolean(opts.fullPage) });
      r.captura = file;
    } catch (e) {
      r.captura = null;
    }
    state.pasos.push(r);
    console.log(`[${pref}] ${r.estado} ${String(n).padStart(2, "0")} ${slug} (${r.ms} ms) ${r.notas}${r.error ? " :: " + r.error : ""}`);
    return r;
  }

  const compact = (p) => {
    const o = {};
    for (const k of [".panel", ".panel-asa", ".panel-titulo h1", ".panel-credito", "#buscador-mapa", ".panel-cuerpo", ".leaflet-control-zoom", ".leaflet-control-attribution", ".ficha", "#nota-punto", ".ficha-acciones", ".buscador-resultados"]) {
      o[k] = p[k] ? `${p[k].top}..${p[k].bottom} (h=${p[k].h}, visH=${p[k].visibleH}, hit=${p[k].centerHit})` : "ausente";
    }
    o.sw = `${p.sw}/${p.cw}`;
    return o;
  };

  let nombrePunto = "";
  let exportPath = "";
  let t0Clic = 0;

  await paso("home", "Home carga (375×812)", async () => {
    const t0 = Date.now();
    await page.goto(BASE + "/", { waitUntil: "load" });
    const cargaMs = Date.now() - t0;
    await page.waitForSelector("h1");
    const h1 = (await page.locator("h1").innerText()).trim();
    const ov = await overflow(page);
    const scan = await loginScan(page);
    const hero = await page.evaluate(() => {
      const b = [...document.querySelectorAll("a.btn")].map((e) => {
        const r = e.getBoundingClientRect();
        return { t: e.textContent.trim(), w: Math.round(r.width), r: Math.round(r.right), l: Math.round(r.left), bottom: Math.round(r.bottom) };
      });
      const nav = [...document.querySelectorAll(".nav a")].map((a) => {
        const r = a.getBoundingClientRect();
        return { t: a.textContent.trim(), l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width) };
      });
      const logo = document.querySelector(".logo")?.getBoundingClientRect();
      return { botones: b, nav, logo: logo ? { r: Math.round(logo.right), w: Math.round(logo.width) } : null, vw: innerWidth };
    });
    await page.waitForTimeout(200);
    return {
      notas: `h1="${h1.slice(0, 50)}" · carga=${cargaMs}ms · scrollW=${ov.sw}/${ov.cw} · patrones login=${JSON.stringify(scan.found)} · botones=${JSON.stringify(hero.botones)} · nav=${JSON.stringify(hero.nav)} · logo=${JSON.stringify(hero.logo)}`,
      obs: { homeCargaMs: cargaMs, homeHeroMovil: hero },
    };
  });

  await paso("home-clic-mapa", "Clic en 'Abrir el mapa interactivo'", async () => {
    const t0 = Date.now();
    t0Clic = Date.now();
    await page.getByRole("link", { name: /abrir el mapa interactivo/i }).tap();
    await page.waitForURL(/\/mapa\/$/, { timeout: 30000 });
    await page.waitForSelector(".leaflet-container", { timeout: 60000 });
    return { notas: `URL=${page.url().replace(BASE, "")} · nav=${Date.now() - t0}ms` };
  });

  await paso("mapa-carga", "Mapa listo en móvil (panel colapsado)", async () => {
    await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 60000 });
    await page.waitForFunction(
      () => {
        const canvas = document.querySelector(".mapa-lienzo canvas");
        const chips = [...document.querySelectorAll(".chip")].map((c) => c.textContent || "");
        return Boolean(canvas) && !chips.some((c) => /Cargando/i.test(c)) && document.querySelectorAll(".cluster-icono").length > 0;
      },
      null,
      { timeout: 60000 },
    );
    const tListo = Date.now() - t0Clic;
    await page.waitForTimeout(200);
    const info = await page.evaluate(() => ({
      canvas: document.querySelectorAll(".mapa-lienzo canvas").length,
      kinds: document.querySelectorAll(".kind-fila").length,
      activos: document.querySelectorAll(".kind-fila:not(.apagado)").length,
      panelAbierto: document.querySelector(".panel")?.classList.contains("abierto"),
      asa: document.querySelector(".panel-asa")?.textContent?.trim(),
      asaAria: document.querySelector(".panel-asa")?.getAttribute("aria-expanded"),
      chips: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).filter((t) => /Mostrando|Cargando/.test(t)),
      scrollW: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
      bodyH: document.body.scrollHeight,
      vh: innerHeight,
    }));
    const cs = await clusterSum(page);
    const p = await probe(page);
    return {
      notas: `desde clic=${tListo}ms · canvas=${info.canvas} · cat=${info.kinds} (activas ${info.activos}) · panel abierto=${info.panelAbierto} · asa="${info.asa}" aria=${info.asaAria} · ${info.chips.join("|")} · clusters =${cs.n} suma=${cs.sum} · scrollW=${info.scrollW}/${info.cw} · bodyH=${info.bodyH}/${info.vh}`,
      obs: { mapaDesdeClicMs: tListo, mapaMovil: info, panelColapsado: compact(p), mapaBytes: state.bytesByStep[state.step] || 0 },
    };
  });

  await paso("panel-colapsado", "Panel colapsado: qué queda visible/tapado en la franja inferior", async () => {
    const p = await probe(page);
    const vis = await page.evaluate(() => {
      const asa = document.querySelector(".panel-asa")?.getBoundingClientRect();
      const panel = document.querySelector(".panel")?.getBoundingClientRect();
      const h1 = document.querySelector(".panel-titulo h1")?.getBoundingClientRect();
      const input = document.querySelector("#buscador-mapa")?.getBoundingClientRect();
      const att = document.querySelector(".leaflet-control-attribution")?.getBoundingClientRect();
      const zoom = document.querySelector(".leaflet-control-zoom")?.getBoundingClientRect();
      return {
        panel: panel && { top: Math.round(panel.top), h: Math.round(panel.height) },
        asa: asa && { top: Math.round(asa.top), bottom: Math.round(asa.bottom), h: Math.round(asa.height) },
        h1: h1 && { top: Math.round(h1.top), bottom: Math.round(h1.bottom) },
        input: input && { top: Math.round(input.top), bottom: Math.round(input.bottom), h: Math.round(input.height) },
        att: att && { top: Math.round(att.top), bottom: Math.round(att.bottom), left: Math.round(att.left), right: Math.round(att.right) },
        zoom: zoom && { top: Math.round(zoom.top), bottom: Math.round(zoom.bottom), left: Math.round(zoom.left) },
      };
    });
    return { notas: `geometría=${JSON.stringify(vis)} · probe=${JSON.stringify(compact(p))}`, obs: { panelColapsadoGeo: vis } };
  });

  let scanMapa = {};
  await paso("sin-login", "Sin login: barrido de textos de cuenta en /mapa/ (móvil)", async () => {
    scanMapa = await loginScan(page);
    return { notas: `patrones=${JSON.stringify(scanMapa.found)} · clickables=${JSON.stringify(scanMapa.clickables)} · pw=${scanMapa.pw} · forms=${scanMapa.forms}`, obs: { scanMapa } };
  });

  await paso("abrir-panel-asa", "Abrir el panel con el asa", async () => {
    const t0 = Date.now();
    const asaBox = await page.locator(".panel-asa").boundingBox();
    await page.locator(".panel-asa").tap();
    await page.waitForFunction(() => document.querySelector(".panel")?.classList.contains("abierto"), null, { timeout: 8000 });
    await page.waitForTimeout(450);
    const ms = Date.now() - t0;
    const p = await probe(page);
    const s = await page.evaluate(() => ({
      abierto: document.querySelector(".panel")?.classList.contains("abierto"),
      asa: document.querySelector(".panel-asa")?.textContent?.trim(),
      aria: document.querySelector(".panel-asa")?.getAttribute("aria-expanded"),
      panelTop: Math.round(document.querySelector(".panel").getBoundingClientRect().top),
      panelH: Math.round(document.querySelector(".panel").getBoundingClientRect().height),
      cuerpoScroll: document.querySelector(".panel-cuerpo")?.scrollHeight,
      cuerpoClient: document.querySelector(".panel-cuerpo")?.clientHeight,
      kindsVisibles: [...document.querySelectorAll(".kind-fila")].filter((e) => { const r = e.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }).length,
    }));
    return { notas: `asa en y=${Math.round(asaBox.y)} h=${Math.round(asaBox.height)} · abierto=${s.abierto} en ${ms}ms · asa="${s.asa}" aria=${s.aria} · panelTop=${s.panelTop} h=${s.panelH} · scroll cuerpo=${s.cuerpoScroll}/${s.cuerpoClient} · filas visibles=${s.kindsVisibles}/55`, obs: { panelAbierto: compact(p), panelAbiertoInfo: s } };
  });

  await paso("buscar-cajero", "Buscar 'cajero' en el buscador (móvil)", async () => {
    const t0 = Date.now();
    await page.locator("#buscador-mapa").fill("cajero");
    await page.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
    const ms = Date.now() - t0;
    const items = await page.evaluate(() => [...document.querySelectorAll(".buscador-resultados li button")].slice(0, 3).map((b) => b.textContent.trim().replace(/\s+/g, " ")));
    const count = await page.locator(".buscador-resultados li").count();
    const box = await page.locator(".buscador-resultados").boundingBox();
    const p = await probe(page);
    return { notas: `resultados=${count} en ${ms}ms · lista y=${Math.round(box.y)}..${Math.round(box.y + box.height)} (vh=812) · primeros: ${items.map((i) => `"${i}"`).join(" / ")} · probe lista=${JSON.stringify(p[".buscador-resultados"])}`, obs: { buscarMs: ms, resCount: count, resBox: box } };
  });

  await paso("abrir-resultado", "Abrir el primer resultado → ficha (móvil)", async () => {
    const t0 = Date.now();
    await page.locator(".buscador-resultados li button").first().tap();
    await page.waitForSelector(".ficha h2", { timeout: 20000 });
    const ms = Date.now() - t0;
    await page.waitForTimeout(400);
    const f = await page.evaluate(() => ({
      nombre: document.querySelector(".ficha h2")?.textContent?.trim(),
      tipo: document.querySelector(".ficha-tipo")?.textContent?.trim(),
      zona: document.querySelector(".ficha-zona")?.textContent?.trim(),
      desc: document.querySelector(".ficha-desc")?.textContent?.trim() || "(sin descripción)",
      fuente: document.querySelector(".ficha-fuente")?.textContent?.trim().replace(/\s+/g, " ").slice(0, 90),
      url: location.pathname + location.search,
      abierto: document.querySelector(".panel")?.classList.contains("abierto"),
      botones: [...document.querySelectorAll(".ficha-acciones button")].map((b) => b.textContent.trim()),
    }));
    nombrePunto = f.nombre;
    const p = await probe(page);
    return {
      notas: `ficha="${f.nombre}" en ${ms}ms · tipo="${f.tipo}" · zona="${f.zona}" · desc="${f.desc.slice(0, 40)}" · botones=${JSON.stringify(f.botones)} · panelAbierto=${f.abierto} · url=${f.url} · ficha=${JSON.stringify(p[".ficha"])} · acciones=${JSON.stringify(p[".ficha-acciones"])} · nota=${JSON.stringify(p["#nota-punto"])}`,
      obs: { fichaMovil: f, fichaMs: ms },
    };
  });

  await paso("marcar-favorito", "Marcar encontrado y favorito (móvil)", async () => {
    const t0 = Date.now();
    await page.locator(".ficha-acciones button").first().tap();
    await page.waitForFunction(() => /✓\s*Encontrado/.test(document.querySelectorAll(".ficha-acciones button")[0]?.textContent || ""), null, { timeout: 8000 });
    const b1 = (await page.locator(".ficha-acciones button").first().innerText()).trim();
    await page.locator(".ficha-acciones button").nth(1).tap();
    await page.waitForFunction(() => /★/.test(document.querySelectorAll(".ficha-acciones button")[1]?.textContent || ""), null, { timeout: 8000 });
    const b2 = (await page.locator(".ficha-acciones button").nth(1).innerText()).trim();
    const ls = await page.evaluate(() => localStorage.getItem("gtall6-progreso"));
    return { notas: `botones="${b1}" / "${b2}" en ${Date.now() - t0}ms · ls=${ls}` };
  });

  await paso("nota", "Escribir nota (móvil, ¿hay que hacer scroll?)", async () => {
    const before = await page.evaluate(() => {
      const t = document.querySelector("#nota-punto");
      const r = t.getBoundingClientRect();
      return { top: Math.round(r.top), bottom: Math.round(r.bottom), inVp: r.top >= 56 && r.bottom <= innerHeight, scrollTop: document.querySelector(".panel-cuerpo").scrollTop };
    });
    const nota = "nota QA T08 móvil ✓";
    await page.locator("#nota-punto").tap();
    await page.locator("#nota-punto").fill(nota);
    await page.waitForTimeout(300);
    const val = await page.locator("#nota-punto").inputValue();
    const after = await page.evaluate(() => {
      const t = document.querySelector("#nota-punto");
      const r = t.getBoundingClientRect();
      return { top: Math.round(r.top), bottom: Math.round(r.bottom), scrollTop: document.querySelector(".panel-cuerpo").scrollTop };
    });
    const ls = await page.evaluate(() => localStorage.getItem("gtall6-progreso"));
    return {
      estado: val === nota ? "PASA" : "FALLA",
      notas: `antes de tocar: textarea ${before.top}..${before.bottom} inVp=${before.inVp} scroll=${before.scrollTop} · tras tocar: ${after.top}..${after.bottom} scroll=${after.scrollTop} · valor="${val}" · ls=${ls}`,
      obs: { notaMovil: { before, after } },
    };
  });

  await paso("cerrar-panel-asa", "Cerrar panel con el asa: el mapa queda usable", async () => {
    const box = await page.locator(".panel-asa").boundingBox();
    await page.locator(".panel-asa").tap();
    await page.waitForFunction(() => !document.querySelector(".panel")?.classList.contains("abierto"), null, { timeout: 8000 });
    await page.waitForTimeout(500);
    const antesZoom = await page.evaluate(() => document.querySelector(".leaflet-map-pane")?.getAttribute("style") || "");
    const zb = await page.locator(".leaflet-control-zoom-in").boundingBox();
    let zoomOk = null;
    let trasZoom = "";
    let zoomError = null;
    try {
      await page.locator(".leaflet-control-zoom-in").tap({ timeout: 5000 });
      await page.waitForTimeout(700);
      trasZoom = await page.evaluate(() => document.querySelector(".leaflet-map-pane")?.getAttribute("style") || "");
      zoomOk = trasZoom !== antesZoom;
    } catch (e) {
      zoomError = String(e.message).split("\n")[0].slice(0, 160);
    }
    const p = await probe(page);
    const s = await page.evaluate(() => ({
      abierto: document.querySelector(".panel")?.classList.contains("abierto"),
      asa: document.querySelector(".panel-asa")?.textContent?.trim(),
      fichaVisible: (() => {
        const f = document.querySelector(".ficha");
        if (!f) return false;
        const r = f.getBoundingClientRect();
        return r.top < innerHeight && r.bottom > 0 && r.height > 0;
      })(),
      panelTop: Math.round(document.querySelector(".panel").getBoundingClientRect().top),
    }));
    return {
      notas: `asa en y=${Math.round(box.y)} · abierto=${s.abierto} · asa="${s.asa}" · panelTop=${s.panelTop} · fichaVisible(colapsado)=${s.fichaVisible} · zoom tap en (${Math.round(zb.x + zb.width / 2)},${Math.round(zb.y + zb.height / 2)}) cambió el mapa=${zoomOk}${zoomError ? " err=" + zoomError : ""} · probe=${JSON.stringify(compact(p))}`,
      obs: { trasCerrarPanel: { ...s, zoomOk, zoomError } },
    };
  });

  await paso("reabrir-panel", "Reabrir panel y volver a la lista", async () => {
    await page.locator(".panel-asa").tap();
    await page.waitForFunction(() => document.querySelector(".panel")?.classList.contains("abierto"), null, { timeout: 8000 });
    await page.waitForTimeout(450);
    const tieneFicha = await page.locator(".ficha").count();
    if (tieneFicha) await page.getByRole("button", { name: /volver a la lista/i }).tap();
    await page.waitForSelector(".kind-fila", { timeout: 15000 });
    await page.waitForTimeout(200);
    const s = await page.evaluate(() => ({
      kinds: document.querySelectorAll(".kind-fila").length,
      activos: document.querySelectorAll(".kind-fila:not(.apagado)").length,
      progreso: document.querySelector(".progreso-texto")?.textContent?.trim().replace(/\s+/g, " "),
      miProgreso: [...document.querySelectorAll(".panel-acciones button")].map((b) => b.textContent.trim()).find((t) => /Mi progreso/.test(t)),
      abierto: document.querySelector(".panel")?.classList.contains("abierto"),
    }));
    return { notas: `ficha previa=${tieneFicha} · categorías=${s.kinds} activas=${s.activos} · progreso="${s.progreso}" · "${s.miProgreso}" · abierto=${s.abierto}` };
  });

  await paso("activar-todas", "Filtros móvil: 'Activar todas'", async () => {
    await longtasks(page);
    const t0 = Date.now();
    await page.getByRole("button", { name: "Activar todas", exact: true }).tap();
    let maxLag = 0;
    let tEtiqueta = null;
    let tListo = null;
    for (let i = 0; i < 400; i++) {
      const l0 = Date.now();
      let r;
      try {
        r = await page.evaluate(() => {
          const chip = [...document.querySelectorAll(".chip")].map((c) => c.textContent || "").find((t) => /Mostrando/.test(t)) || "";
          const cargando = [...document.querySelectorAll(".chip")].some((c) => /Cargando/i.test(c));
          return { chip, cargando, clusters: document.querySelectorAll(".cluster-icono").length };
        });
      } catch (e) {
        r = {};
      }
      const lag = Date.now() - l0;
      if (lag > maxLag) maxLag = lag;
      if (!tEtiqueta && r.chip && /9\.305/.test(r.chip)) tEtiqueta = Date.now() - t0;
      if (tEtiqueta && r.cargando === false && r.clusters > 0) {
        tListo = Date.now() - t0;
        break;
      }
      await page.waitForTimeout(60);
    }
    const est = await esperarEstable(page, /9\.305/);
    const tEstable = Date.now() - t0;
    const lt = await longtasks(page);
    const fin = await page.evaluate(() => ({
      chip: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).filter((t) => /Mostrando|Cargando/.test(t)),
      activos: document.querySelectorAll(".kind-fila:not(.apagado)").length,
    }));
    const cs = { n: est.n, sum: est.sum };
    const reqs = state.puntosReqByStep[state.step] || 0;
    return {
      notas: `etiqueta 9.305 a los ${tEtiqueta ?? "?"}ms · 1er aviso sin 'Cargando' a los ${tListo ?? "?"}ms · ESTABLE a los ${tEstable}ms · latencia máx UI=${maxLag}ms · longtasks=${lt.n} (total ${lt.totalMs}ms, máx ${lt.maxMs}ms) · activas=${fin.activos} · clusters=${cs.n} suma=${cs.sum} (esperado 9305) · ficheros pedidos=${reqs} · chip="${fin.chip.join(" | ")}"`,
      obs: { activarTodas: { tEtiqueta, tListo, tEstable, maxLag, lt, clusters: cs.n, suma: cs.sum, reqs } },
    };
  });

  await paso("desactivar-todas", "Filtros móvil: 'Desactivar todas'", async () => {
    await longtasks(page);
    const t0 = Date.now();
    await page.getByRole("button", { name: "Desactivar todas", exact: true }).tap();
    let tListo = null;
    let maxLag = 0;
    for (let i = 0; i < 200; i++) {
      const l0 = Date.now();
      let r;
      try {
        r = await page.evaluate(() => ({
          chip: [...document.querySelectorAll(".chip")].map((c) => c.textContent || "").find((t) => /Mostrando/.test(t)) || "",
          clusters: document.querySelectorAll(".cluster-icono").length,
        }));
      } catch (e) {
        r = {};
      }
      const lag = Date.now() - l0;
      if (lag > maxLag) maxLag = lag;
      if (r.chip && /0\s*puntos/.test(r.chip) && r.clusters === 0) {
        tListo = Date.now() - t0;
        break;
      }
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(300);
    const lt = await longtasks(page);
    const fin = await page.evaluate(() => ({
      chip: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).find((t) => /Mostrando/.test(t)),
      activos: document.querySelectorAll(".kind-fila:not(.apagado)").length,
    }));
    return { notas: `chip 0 puntos + clusters 0 a los ${tListo ?? "?"}ms · latencia máx UI=${maxLag}ms · longtasks=${lt.n} (${lt.totalMs}ms, máx ${lt.maxMs}ms) · chip="${fin.chip}" · activas=${fin.activos}`, obs: { desactivarTodas: { tListo, maxLag, lt } } };
  });

  await paso("solo-categoria", "Filtro 'Solo' de 'Tiendas y servicios' (móvil)", async () => {
    const fila = page.locator(".kind-fila", { hasText: "Tiendas y servicios" });
    await fila.scrollIntoViewIfNeeded();
    await fila.locator(".kind-boton").tap();
    await page.waitForFunction(() => /Mostrando\s*559/.test(document.querySelector(".panel-cuerpo")?.textContent || ""), null, { timeout: 20000 });
    await page.waitForFunction(() => ![...document.querySelectorAll(".chip")].some((c) => /Cargando/i.test(c)), null, { timeout: 20000 });
    const sb = await fila.locator(".kind-solo").boundingBox();
    const t0 = Date.now();
    await fila.locator(".kind-solo").tap();
    await page.waitForTimeout(450);
    const s = await page.evaluate(() => ({
      chip: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).find((t) => /Mostrando/.test(t)),
      activos: [...document.querySelectorAll(".kind-fila:not(.apagado) .kind-nombre")].map((e) => e.textContent.trim()),
    }));
    const cs = await clusterSum(page);
    return { notas: `botón 'Solo' en x=${Math.round(sb.x)}..${Math.round(sb.x + sb.width)} y=${Math.round(sb.y)} (vw=375) · chip="${s.chip}" · activas=${JSON.stringify(s.activos)} · clusters suma=${cs.sum} · ${Date.now() - t0}ms` };
  });

  await paso("solo-no-encontrados", "Checkbox 'Solo no encontrados' con un punto marcado (móvil)", async () => {
    const row = page.locator('label.chip:has-text("Solo no encontrados")');
    await row.scrollIntoViewIfNeeded();
    const antes = await clusterSum(page);
    await row.locator('input[type="checkbox"]').check();
    let despues = antes;
    let tCambio = null;
    const t0 = Date.now();
    for (let i = 0; i < 40; i++) {
      despues = await clusterSum(page);
      if (despues.sum !== antes.sum) {
        tCambio = Date.now() - t0;
        break;
      }
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(300);
    await row.locator('input[type="checkbox"]').uncheck();
    await page.waitForTimeout(500);
    const tras = await clusterSum(page);
    const excluido = despues.sum === antes.sum - 1;
    return { estado: excluido ? "PASA" : "FALLA", notas: `sum antes=${antes.sum} (${antes.n}) · con filtro=${despues.sum} (${despues.n}) en ${tCambio ?? "?"}ms · al desmarcar=${tras.sum} · excluido=${excluido}` };
  });

  await paso("modal-progreso", "Abrir 'Mi progreso' (móvil)", async () => {
    const btn = page.getByRole("button", { name: /mi progreso/i });
    await btn.scrollIntoViewIfNeeded();
    await btn.tap();
    await page.waitForSelector(".modal", { timeout: 10000 });
    await page.waitForTimeout(300);
    const g = await page.evaluate(() => {
      const m = document.querySelector(".modal").getBoundingClientRect();
      const btns = [...document.querySelectorAll(".modal button")].map((b) => {
        const r = b.getBoundingClientRect();
        return { t: b.textContent.trim(), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) };
      });
      return { modal: { top: Math.round(m.top), bottom: Math.round(m.bottom), left: Math.round(m.left), right: Math.round(m.right) }, btns, vw: innerWidth, vh: innerHeight, texto: document.querySelector(".modal").innerText.replace(/\s+/g, " ").slice(0, 220), sw: document.documentElement.scrollWidth };
    });
    const scan = await loginScan(page);
    return { notas: `modal=${JSON.stringify(g.modal)} · botones=${JSON.stringify(g.btns)} · vw=${g.vw} vh=${g.vh} sw=${g.sw} · texto="${g.texto}" · login=${JSON.stringify(scan.found)}`, obs: { modalMovil: g } };
  });

  await paso("exportar", "Exportar archivo (móvil)", async () => {
    const t0 = Date.now();
    const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 20000 }), page.getByRole("button", { name: /exportar archivo/i }).tap()]);
    const ms = Date.now() - t0;
    const nombre = dl.suggestedFilename();
    exportPath = path.join(EVID, `gtall6-progreso-${pref}.json`);
    await dl.saveAs(exportPath);
    const raw = fs.readFileSync(exportPath, "utf-8");
    let val = { ok: false };
    try {
      const j = JSON.parse(raw);
      const clave = Object.keys(j.puntos || {})[0];
      val = { ok: j.app === "gtall6" && j.version === 1 && Boolean(clave), clave, entrada: clave ? j.puntos[clave] : null, n: Object.keys(j.puntos || {}).length };
    } catch (e) {
      val = { ok: false, error: String(e.message) };
    }
    await page.waitForTimeout(300);
    const m = await page.locator(".modal").innerText();
    return { estado: val.ok && nombre === "gtall6-progreso.json" ? "PASA" : "FALLA", notas: `archivo="${nombre}" en ${ms}ms · JSON=${JSON.stringify(val)} · aviso exportado=${/exportado/i.test(m)} · modal="${m.replace(/\s+/g, " ").slice(0, 170)}"` };
  });

  await paso("borrar-todo", "Borrar todo (confirm aceptado, móvil)", async () => {
    const d0 = state.dialogs.length;
    await page.getByRole("button", { name: /borrar todo/i }).tap();
    await page.waitForTimeout(700);
    const dlg = state.dialogs.slice(d0);
    const m = await page.locator(".modal").innerText();
    const ls = await page.evaluate(() => localStorage.getItem("gtall6-progreso"));
    const ok = /Progreso borrado/i.test(m);
    return { estado: ok ? "PASA" : "FALLA", notas: `confirm=${JSON.stringify(dlg)} · modal="${m.replace(/\s+/g, " ").slice(0, 170)}" · ls=${ls}` };
  });

  await paso("importar", "Importar archivo exportado (móvil)", async () => {
    const t0 = Date.now();
    await page.locator('.modal input[type="file"]').setInputFiles(exportPath);
    await page.waitForFunction(() => /Importados/i.test(document.querySelector(".modal")?.textContent || ""), null, { timeout: 15000 });
    const ms = Date.now() - t0;
    const m = await page.locator(".modal").innerText();
    const ls = await page.evaluate(() => localStorage.getItem("gtall6-progreso"));
    const ok = /Importados 1 puntos/i.test(m.replace(/\s+/g, " "));
    return { estado: ok ? "PASA" : "FALLA", notas: `aviso="${(m.match(/Importados[^.]*\./) || [""])[0]}" en ${ms}ms · ls=${ls}` };
  });

  await paso("cerrar-y-recargar", "Cerrar modal y recargar: progreso persiste (móvil)", async () => {
    const cb = page.getByRole("button", { name: "Cerrar", exact: true });
    await cb.scrollIntoViewIfNeeded();
    await cb.tap();
    await page.waitForSelector(".modal", { state: "detached", timeout: 8000 });
    await page.waitForTimeout(300);
    const antes = await page.evaluate(() => document.querySelector(".progreso-texto")?.textContent?.trim().replace(/\s+/g, " "));
    const t0 = Date.now();
    await page.reload({ waitUntil: "load" });
    await page.waitForSelector(".leaflet-container", { timeout: 60000 });
    await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 60000 });
    await page.waitForTimeout(500);
    const ms = Date.now() - t0;
    const s = await page.evaluate(() => ({
      progreso: document.querySelector(".progreso-texto")?.textContent?.trim().replace(/\s+/g, " "),
      abierto: document.querySelector(".panel")?.classList.contains("abierto"),
      asa: document.querySelector(".panel-asa")?.textContent?.trim(),
      ficha: Boolean(document.querySelector(".ficha")),
      ls: localStorage.getItem("gtall6-progreso"),
    }));
    const ok = /1 de 9\.305/.test(s.progreso || "");
    return { estado: ok ? "PASA" : "FALLA", notas: `antes="${antes}" · recarga ${ms}ms · tras recargar="${s.progreso}" · abierto=${s.abierto} · asa="${s.asa}" · ls=${s.ls}` };
  });

  await paso("enlace-directo", "Enlace directo /mapa/?p=clothing-001 (móvil)", async () => {
    const t0 = Date.now();
    await page.goto(BASE + "/mapa/?p=clothing-001", { waitUntil: "load" });
    await page.waitForSelector(".leaflet-container", { timeout: 60000 });
    await page.waitForSelector(".ficha h2", { timeout: 30000 });
    await page.waitForTimeout(500);
    const ms = Date.now() - t0;
    const s = await page.evaluate(() => {
      const r = document.querySelector(".ficha h2")?.getBoundingClientRect();
      const p = document.querySelector(".panel")?.getBoundingClientRect();
      return {
        nombre: document.querySelector(".ficha h2")?.textContent?.trim(),
        url: location.pathname + location.search,
        abierto: document.querySelector(".panel")?.classList.contains("abierto"),
        h2: r && { top: Math.round(r.top), bottom: Math.round(r.bottom) },
        panel: p && { top: Math.round(p.top), bottom: Math.round(p.bottom) },
        mapaVisiblePx: p ? Math.round(p.top - 56) : null,
      };
    });
    const ok = s.url.includes("p=clothing-001") && Boolean(s.nombre) && s.abierto;
    return { estado: ok ? "PASA" : "FALLA", notas: `ficha="${s.nombre}" en ${ms}ms · url=${s.url} · panel abierto=${s.abierto} (top=${s.panel?.top}, mapa visible=${s.mapaVisiblePx}px) · h2 y=${s.h2?.top}..${s.h2?.bottom}`, obs: { enlaceDirectoMovil: s } };
  });

  await paso("nav-guias", "Header → Guías (móvil)", async () => {
    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("link", { name: "Guías", exact: true }).tap();
    await page.waitForURL(/\/guias\/$/, { timeout: 20000 });
    await page.waitForSelector(".lista-piezas .tarjeta h3 a", { timeout: 15000 });
    const n = await page.locator(".lista-piezas .tarjeta h3 a").count();
    const ov = await overflow(page);
    const header = await page.evaluate(() => {
      const items = [...document.querySelectorAll(".header-inner > *")].map((e) => { const r = e.getBoundingClientRect(); return { t: (e.textContent || "").trim().slice(0, 30), l: Math.round(r.left), r: Math.round(r.right), top: Math.round(r.top), bottom: Math.round(r.bottom) }; });
      const nav = [...document.querySelectorAll(".nav a")].map((a) => { const r = a.getBoundingClientRect(); return { t: a.textContent.trim(), l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height) }; });
      return { items, nav, vw: innerWidth, headerH: Math.round(document.querySelector(".header").getBoundingClientRect().height) };
    });
    return { notas: `guías=${n} · scrollW=${ov.sw}/${ov.cw} · header=${JSON.stringify(header)}` };
  });

  await paso("abrir-guia", "Abrir una guía (contenido y fuentes, móvil)", async () => {
    await page.locator(".lista-piezas .tarjeta h3 a").first().tap();
    await page.waitForSelector(".articulo-cabecera h1", { timeout: 20000 });
    await page.waitForSelector("article.prosa h2", { timeout: 15000 });
    const s = await page.evaluate(() => ({
      h1: document.querySelector(".articulo-cabecera h1")?.textContent?.trim(),
      h2s: document.querySelectorAll("article.prosa h2").length,
      parrafos: document.querySelectorAll("article.prosa p").length,
      fuentes: document.querySelectorAll(".fuentes li a").length,
      url: location.pathname,
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }));
    const ok = s.h2s > 0 && s.fuentes > 0 && s.parrafos > 0;
    return { estado: ok ? "PASA" : "FALLA", notas: `h1="${s.h1.slice(0, 45)}" · h2=${s.h2s} · párrafos=${s.parrafos} · fuentes=${s.fuentes} · url=${s.url} · scrollW=${s.sw}/${s.cw}` };
  });

  await paso("nav-historia", "Header → Historia (móvil)", async () => {
    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("link", { name: "Historia", exact: true }).tap();
    await page.waitForURL(/\/historia\/$/, { timeout: 20000 });
    await page.waitForSelector(".lista-piezas .tarjeta", { timeout: 15000 });
    const n = await page.locator(".lista-piezas .tarjeta").count();
    return { notas: `piezas=${n}` };
  });

  await paso("historia-spoilers", "Pieza con spoilers: aviso visible (móvil)", async () => {
    await page.locator(".lista-piezas .tarjeta h3 a").last().tap();
    await page.waitForSelector(".aviso-spoiler", { timeout: 20000 });
    const s = await page.evaluate(() => {
      const a = document.querySelector(".aviso-spoiler");
      const r = a.getBoundingClientRect();
      return { h1: document.querySelector(".articulo-cabecera h1")?.textContent?.trim(), aviso: a.textContent.trim(), top: Math.round(r.top), visible: r.top >= 0 && r.top < innerHeight && r.height > 0, fuentes: document.querySelectorAll(".fuentes li").length, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
    });
    return { estado: s.visible ? "PASA" : "FALLA", notas: `h1="${s.h1.slice(0, 40)}" · aviso top=${s.top} visible=${s.visible} · fuentes=${s.fuentes} · scrollW=${s.sw}/${s.cw}` };
  });

  await paso("nav-acerca", "Header → Acerca (móvil)", async () => {
    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("link", { name: "Acerca", exact: true }).tap();
    await page.waitForURL(/\/acerca\/$/, { timeout: 20000 });
    await page.waitForSelector("main", { timeout: 15000 });
    await page.waitForTimeout(200);
    const s = await page.evaluate(() => ({ texto: document.querySelector("main").innerText.replace(/\s+/g, " "), h1: document.querySelector("main h1")?.textContent?.trim(), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    const ok = /no está afiliada/i.test(s.texto) && /Open GTA 6 Map/i.test(s.texto);
    return { estado: ok ? "PASA" : "FALLA", notas: `h1="${s.h1}" · afiliación=${/no está afiliada/i.test(s.texto)} · Open GTA 6 Map=${/Open GTA 6 Map/i.test(s.texto)} · scrollW=${s.sw}/${s.cw}` };
  });

  await paso("nav-mapa-vuelta", "Header → Mapa (móvil): mapa usable tras la ronda", async () => {
    const t0 = Date.now();
    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("link", { name: "Mapa", exact: true }).tap();
    await page.waitForURL(/\/mapa\/$/, { timeout: 20000 });
    await page.waitForSelector(".leaflet-container", { timeout: 60000 });
    await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 60000 });
    await page.waitForFunction(() => document.querySelectorAll(".cluster-icono").length > 0, null, { timeout: 30000 });
    const ms = Date.now() - t0;
    const p = await page.evaluate(() => document.querySelector(".progreso-caja")?.textContent?.trim().replace(/\s+/g, " ") || "(oculto: panel colapsado)");
    return { notas: `mapa listo en ${ms}ms · progreso visible="${p}"` };
  });

  state.obs.nombrePunto = nombrePunto;
  state.obs.exportPath = exportPath;
  await context.close();
  return state;
}

// ------------------------------------------------------------------ OFFLINE
async function pruebaOffline(browser, cfg, pref) {
  const res = { pref, pasos: [], console: [], pageerrors: [], http: [], failed: [] };
  const context = await browser.newContext(cfg);
  const page = await context.newPage();
  const stepRef = { step: 0 };
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") res.console.push({ step: stepRef.step, tipo: m.type(), texto: m.text().slice(0, 200) });
  });
  page.on("pageerror", (e) => res.pageerrors.push({ step: stepRef.step, texto: String(e.message).slice(0, 200) }));
  page.on("response", (r) => {
    if (r.status() >= 400) res.http.push({ step: stepRef.step, status: r.status(), url: r.url().replace(BASE, "") });
  });
  page.on("requestfailed", (r) => res.failed.push({ step: stepRef.step, url: r.url().replace(BASE, "").slice(0, 120), error: r.failure()?.errorText }));
  const shot = async (name) => page.screenshot({ path: path.join(EVID, name) });

  const paso = async (slug, fn) => {
    stepRef.step += 1;
    const t0 = Date.now();
    const r = { n: stepRef.step, slug, estado: "PASA", notas: "", error: null, captura: null };
    try {
      r.notas = (await fn()) || "";
    } catch (e) {
      r.estado = "FALLA";
      r.error = String(e.message).split("\n")[0].slice(0, 260);
    }
    r.ms = Date.now() - t0;
    const file = `${pref}-offline-${String(stepRef.step).padStart(2, "0")}-${slug}.png`;
    try {
      await shot(file);
      r.captura = file;
    } catch {}
    res.pasos.push(r);
    console.log(`[${pref}-offline] ${r.estado} ${slug} (${r.ms}ms) ${r.notas}${r.error ? " :: " + r.error : ""}`);
  };

  await paso("visita-online", async () => {
    await gotoMapaYEsperar(page, "/mapa/");
    await page.locator("#buscador-mapa").fill("cajero");
    await page.waitForSelector(".buscador-resultados li button", { timeout: 15000 });
    await page.locator(".buscador-resultados li button").first().click();
    await page.waitForSelector(".ficha h2", { timeout: 15000 });
    let sw = false;
    try {
      sw = await page.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), 8000))]));
      await page.waitForTimeout(1500);
    } catch {}
    const ctrl = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    const regs = await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
    return `mapa listo · SW ready=${sw} controller=${ctrl} registros=${regs}`;
  });

  await paso("recarga-online-con-sw", async () => {
    await page.reload({ waitUntil: "load" });
    await page.waitForSelector(".leaflet-container", { timeout: 30000 });
    await page.waitForFunction(() => document.querySelectorAll(".kind-fila").length >= 50, null, { timeout: 30000 });
    const ctrl = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    const keys = await page.evaluate(async () => {
      const out = {};
      for (const k of await caches.keys()) out[k] = (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname);
      return out;
    });
    const all = Object.values(keys).flat();
    return `controller=${ctrl} · caché=${JSON.stringify(Object.fromEntries(Object.entries(keys).map(([k, v]) => [k, v.length])))} · incluye /mapa/=${all.includes("/mapa/")} indice=${all.includes("/datos/indice.json")} base=${all.includes("/geo/base.json")} shop=${all.includes("/datos/puntos/shop.json")} busqueda=${all.includes("/datos/busqueda.json")} puntos=${all.filter((u) => u.startsWith("/datos/puntos/")).length}`;
  });

  await context.setOffline(true);

  await paso("recarga-offline", async () => {
    let err = null;
    try {
      await page.reload({ waitUntil: "load", timeout: 30000 });
    } catch (e) {
      err = String(e.message).split("\n")[0];
    }
    await page.waitForTimeout(2000);
    const s = await page.evaluate(() => ({
      titulo: document.title,
      url: location.pathname + location.search,
      leaflet: Boolean(document.querySelector(".leaflet-container")),
      kinds: document.querySelectorAll(".kind-fila").length,
      clusters: document.querySelectorAll(".cluster-icono").length,
      canvas: document.querySelectorAll(".mapa-lienzo canvas").length,
      chips: [...document.querySelectorAll(".chip")].map((c) => c.textContent.trim()).filter((t) => /Mostrando|Cargando/.test(t)),
      bodyText: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 160),
    }));
    return `error de navegación=${err} · ${JSON.stringify(s)}`;
  });

  await paso("buscar-offline", async () => {
    const hay = await page.locator("#buscador-mapa").count();
    if (!hay) return "no hay buscador en la página cargada offline";
    await page.locator("#buscador-mapa").fill("cajero");
    let ok = true;
    try {
      await page.waitForSelector(".buscador-resultados li button", { timeout: 8000 });
    } catch {
      ok = false;
    }
    const n = await page.locator(".buscador-resultados li").count();
    if (ok) {
      await page.locator(".buscador-resultados li button").first().click();
      try {
        await page.waitForSelector(".ficha h2", { timeout: 8000 });
      } catch {}
    }
    const s = await page.evaluate(() => ({
      res: document.querySelectorAll(".buscador-resultados li").length,
      ficha: document.querySelector(".ficha h2")?.textContent?.trim() || null,
      clusters: document.querySelectorAll(".cluster-icono").length,
    }));
    return `resultados=${n} ok=${ok} · ${JSON.stringify(s)}`;
  });

  await paso("navegar-guias-offline", async () => {
    let err = null;
    try {
      await page.goto(BASE + "/guias/", { waitUntil: "load", timeout: 20000 });
    } catch (e) {
      err = String(e.message).split("\n")[0];
    }
    await page.waitForTimeout(500);
    const s = await page.evaluate(() => ({ titulo: document.title, h1: document.querySelector("h1")?.textContent?.trim() || null, tarjetas: document.querySelectorAll(".lista-piezas .tarjeta").length, texto: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 120) }));
    return `error=${err} · ${JSON.stringify(s)}`;
  });

  await context.setOffline(false);
  await context.close();
  return res;
}

// ------------------------------------------------------------------ MAIN
const browser = await chromium.launch();
const salida = { ejecutado: new Date().toISOString(), base: BASE, buildInicio: buildSig(), vistas: {} };
try {
  salida.vistas.escritorio = await flujoEscritorio(browser);
  salida.vistas.movil = await flujoMovil(browser);
  salida.offline = {
    escritorio: await pruebaOffline(browser, { viewport: { width: 1280, height: 800 } }, "escritorio"),
    movil: await pruebaOffline(browser, { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, "movil"),
  };
} catch (e) {
  salida.errorGlobal = String(e.stack || e);
  console.error("ERROR GLOBAL:", e);
} finally {
  salida.buildFin = buildSig();
  salida.buildIgual = salida.buildInicio.sha256_12 === salida.buildFin.sha256_12;
  fs.writeFileSync(path.join(EVID, "resultados.json"), JSON.stringify(salida, null, 2));
  await browser.close();
}
console.log("listo → evidencia/T08/resultados.json");
