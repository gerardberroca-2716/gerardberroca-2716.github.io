// Prepara los datos de GTAll6 a partir del dataset abierto "Open GTA 6 Map"
// (https://gta6.fbritoferreira.com / https://github.com/fbritoferreira/gta6, CC BY 4.0).
// Descarga a .cache/gta6 (no se versiona) y genera public/datos/* y public/geo/base.json.
// Uso: node scripts/preparar-datos.mjs   (pnpm datos:preparar)
import fs from "node:fs";
import path from "node:path";

const BASE = "https://gta6.fbritoferreira.com/";
const ROOT = process.cwd();
const CACHE = path.join(ROOT, ".cache", "gta6");
const OUT_DATOS = path.join(ROOT, "public", "datos");
const OUT_PUNTOS = path.join(OUT_DATOS, "puntos");
const OUT_GEO = path.join(ROOT, "public", "geo");

const r1 = (n) => Math.round(n * 10) / 10;
/** Latitud Leaflet CRS.Simple de gtadb.org: (gy - 16384)/32 ∈ [-1024, 0]. y original 0..1024 (sur→norte). */
const alt = (y) => r1(y - 1024);

async function bajar(rel) {
  const local = path.join(CACHE, rel.replaceAll("/", "_"));
  if (!fs.existsSync(local)) {
    const res = await fetch(BASE + rel);
    if (!res.ok) throw new Error(`${rel}: HTTP ${res.status}`);
    fs.mkdirSync(CACHE, { recursive: true });
    fs.writeFileSync(local, Buffer.from(await res.arrayBuffer()));
  }
  return JSON.parse(fs.readFileSync(local, "utf-8"));
}

function escribir(archivo, obj) {
  fs.mkdirSync(path.dirname(archivo), { recursive: true });
  fs.writeFileSync(archivo, JSON.stringify(obj));
}

const TIPOS_DESTACADOS = ["safehouse", "scoop", "stunt", "flamingo", "card"];

async function main() {
  const [categorias, l10n, locs, places, land, surface, roads, rails, distritos, labels, routes] = await Promise.all([
    bajar("data/categories.json"),
    bajar("data/l10n-es.json"),
    bajar("data/locations.json"),
    bajar("data/places.json"),
    bajar("data/land.json"),
    bajar("data/surface.json"),
    bajar("data/roads.json"),
    bajar("data/rails.json"),
    bajar("data/districts.json"),
    bajar("data/labels.json"),
    bajar("data/routes.json"),
  ]);

  // ---------- categorías ----------
  const kinds = categorias.kinds.map((k) => ({
    id: k.key,
    nombre: l10n.kinds[k.key] || k.name,
    grupo: k.group,
    color: k.colour,
    icono: k.icon,
    ...(TIPOS_DESTACADOS.includes(k.key) ? { destacado: true } : {}),
  }));
  const kindIds = new Set(kinds.map((k) => k.id));

  // ---------- puntos ----------
  const porKind = new Map();
  const busqueda = [];
  const totales = new Map();
  const avisos = [];
  for (const p of locs) {
    if (!kindIds.has(p.kind)) { avisos.push(`kind desconocido: ${p.kind} (${p.id})`); continue; }
    const es = l10n.items[p.id] || {};
    const nombre = l10n.names[p.name] || p.name;
    const tipo = l10n.types[p.type] || p.type;
    const desc = es.d || p.description || "";
    const area = p.area || p.region || "";
    // OJO: las capturas in-game del upstream NO están cubiertas por su CC BY 4.0
    // (su LICENSE excluye "in-game screenshots"): no se usan ni se enlazan.
    const shot = "";
    const fuentes = Array.isArray(p.source_urls)
      ? p.source_urls.filter((u) => typeof u === "string" && u.startsWith("https://"))
      : [];
    const fila = [p.id, r1(p.x), alt(p.y), nombre, tipo, desc, area, p.confidence === "community" ? 1 : 0, p.edition || "", shot, fuentes];
    if (!porKind.has(p.kind)) porKind.set(p.kind, []);
    porKind.get(p.kind).push(fila);
    busqueda.push([p.id, p.kind, r1(p.x), alt(p.y), nombre, area]);
    totales.set(p.kind, (totales.get(p.kind) || 0) + 1);
  }

  // ---------- lugares con contraparte real (places.json) → pseudo-categoría "reales" ----------
  const filasReales = [];
  for (const p of places) {
    if (typeof p.x !== "number" || typeof p.y !== "number") continue;
    const nombre = l10n.names[p.name] || p.name;
    const tipo = l10n.kinds[p.kind] || l10n.types[p.kind] || p.kind;
    const partes = [];
    if (p.real_life) partes.push(`Inspirado en un lugar real: ${p.real_life}.`);
    else partes.push("Sin contraparte real documentada.");
    if (p.service) partes.push(`Servicio: ${p.service}.`);
    const area = p.area || "";
    const id = `real-${p.id}`;
    filasReales.push([
      id, r1(p.x), alt(p.y), nombre, tipo, partes.join(" "), area,
      p.confidence === "community" ? 1 : 0, "", "", [],
    ]);
    busqueda.push([id, "reales", r1(p.x), alt(p.y), nombre, area]);
  }
  porKind.set("reales", filasReales);
  totales.set("reales", filasReales.length);
  kinds.push({ id: "reales", nombre: "Sitios con contraparte real", grupo: "Places", color: "#ffc857", icono: "🏨", total: filasReales.length });
  const totalPuntos = locs.length + filasReales.length;

  fs.rmSync(OUT_PUNTOS, { recursive: true, force: true });
  for (const k of kinds) {
    k.total = totales.get(k.id) || 0;
    escribir(path.join(OUT_PUNTOS, `${k.id}.json`), porKind.get(k.id) || []);
  }
  escribir(path.join(OUT_DATOS, "indice.json"), {
    version: 1,
    generado: new Date().toISOString().slice(0, 10),
    fuente: {
      nombre: "Open GTA 6 Map (fbritoferreira)",
      url: "https://gta6.fbritoferreira.com/",
      repo: "https://github.com/fbritoferreira/gta6",
      licencia: "CC BY 4.0",
      nota: "Datos comunitarios traducidos al español; modificados (redondeo y compactado).",
    },
    grupos: Object.entries(l10n.groups).map(([id, nombre]) => ({ id, nombre })),
    tipos: kinds,
    total: totalPuntos,
  });
  escribir(path.join(OUT_DATOS, "busqueda.json"), busqueda);

  // ---------- mapa base ----------
  const flip = (c) => [r1(c[0]), alt(c[1])];
  const flipRing = (ring) => ring.map(flip);
  const tierra = land.map((poly) => poly.map(flipRing));
  const capas = {};
  for (const f of surface.features) {
    const l = f.properties?.layer;
    if (l === "building") continue; // demasiado pesado para v1
    (capas[l] ||= []).push(f.geometry.coordinates.map(flipRing));
  }
  const vias = roads.features
    .filter((f) => f.properties?.kind === "highway" || f.properties?.kind === "main")
    .map((f) => [f.properties.kind, f.geometry.coordinates.map(flip)]);
  const trenes = rails.features.map((f) => f.geometry.coordinates.map(flip));
  const dist = distritos.map((d) => ({ nombre: l10n.names[d.name] || d.name, x: r1(d.x), y: alt(d.y), anillos: d.rings.map(flipRing) }));
  const etiquetas = labels.map((l) => ({
    nombre: l10n.names[l.name] || l.name,
    x: r1(l.x),
    y: alt(l.y),
    ...(l.name === "Vice City" ? { principal: true } : {}),
  }));
  let vista = [0, -1024, 1024, 0];
  {
    let x0 = 1024, y0 = 1024, x1 = 0, y1 = -1024;
    for (const poly of tierra) for (const ring of poly) for (const [x, y] of ring) {
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    vista = [x0, y0, x1, y1];
  }
  escribir(path.join(OUT_GEO, "etiquetas.json"), { vista, etiquetas });
  escribir(path.join(CACHE, "base.json"), {
    fuente: "Open GTA 6 Map (fbritoferreira), CC BY 4.0 — modificado (1 decimal, y invertida)",
    vista,
    tierra,
    capas,
    vias,
    trenes,
    distritos: dist,
    etiquetas,
    rutas: routes.map((r) => ({ ref: r.ref, tipo: r.kind, x: r1(r.x), y: alt(r.y) })),
  });

  console.log(JSON.stringify({
    puntos: locs.length,
    lugares_reales: filasReales.length,
    total: totalPuntos,
    kinds: kinds.length,
    kinds_con_datos: [...totales.keys()].length,
    avisos: avisos.slice(0, 5),
    busqueda: busqueda.length,
    tierra_polys: tierra.length,
    vias: vias.length,
    trenes: trenes.length,
    bytes_indice: fs.statSync(path.join(OUT_DATOS, "indice.json")).size,
    bytes_busqueda: fs.statSync(path.join(OUT_DATOS, "busqueda.json")).size,
    bytes_base: fs.statSync(path.join(CACHE, "base.json")).size,
  }, null, 1));
}

main().catch((e) => { console.error(e); process.exit(1); });
