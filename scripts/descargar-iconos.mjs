// Descarga los iconos SVG por categoría (Lucide static v1.77.0, licencia ISC) del proyecto
// Open GTA 6 Map (https://gta6.fbritoferreira.com/icons/<kind>.svg) a public/iconos/tipos/<kind>.svg.
// La categoría propia "reales" reutiliza el icono "hotel".
// Uso: node scripts/descargar-iconos.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, "public", "iconos", "tipos");
const BASE = "https://gta6.fbritoferreira.com/icons/";
const ALIAS = { reales: "hotel" };

fs.mkdirSync(OUT, { recursive: true });
const indice = JSON.parse(fs.readFileSync(path.join(ROOT, "public", "datos", "indice.json"), "utf8"));

let ok = 0;
const fallos = [];
for (const t of indice.tipos) {
  const src = ALIAS[t.id] || t.id;
  const url = `${BASE}${src}.svg`;
  try {
    const r = await fetch(url, { headers: { "User-Agent": "Arthur-Helix/1.0 (GTAll6)" } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const svg = await r.text();
    if (!svg.includes("<svg")) throw new Error("respuesta no SVG");
    fs.writeFileSync(path.join(OUT, `${t.id}.svg`), svg);
    ok++;
  } catch (e) {
    fallos.push(`${t.id} (${src}): ${e.message}`);
  }
}

fs.writeFileSync(
  path.join(OUT, "ORIGEN.txt"),
  [
    "Iconos de categoría descargados de https://gta6.fbritoferreira.com/icons/<kind>.svg",
    "(proyecto Open GTA 6 Map). Iconos base: lucide-static v1.77.0 — ISC License — https://lucide.dev",
    "Copia local para uso offline. No se modifican.",
    "",
  ].join("\n"),
);

console.log(JSON.stringify({ descargados: ok, fallos }, null, 1));
