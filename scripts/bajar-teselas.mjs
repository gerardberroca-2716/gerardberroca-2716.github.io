// Baja las teselas del mapa de Leónida de gtadb.org (CC BY 4.0) al proyecto, igual que indica su readme
// (copia, NO hotlink): sparse-checkout de maps/tiles/6/day y copia de z0..z5 a public/tiles/leonida/.
// z6 (117 MB, 23.182 teselas) se omite para mantener el sitio ligero: el mapa usa maxNativeZoom 5 (sobre-zoom).
// Requiere git. Uso: node scripts/bajar-teselas.mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CACHE = path.join(ROOT, ".cache", "gtadb_tiles");
const DEST = path.join(ROOT, "public", "tiles", "leonida");
const REPO = "https://github.com/rolux/gtadb.org.git";

if (!fs.existsSync(CACHE)) {
  console.log("clonando (sparse)…");
  execFileSync("git", ["clone", "--depth", "1", "--filter=blob:none", "--sparse", REPO, CACHE], { stdio: "inherit" });
  execFileSync("git", ["-C", CACHE, "sparse-checkout", "set", "maps/tiles/6/day"], { stdio: "inherit" });
} else {
  console.log("reutilizando .cache/gtadb_tiles (borra la carpeta para re-descargar)");
}

const origen = path.join(CACHE, "maps", "tiles", "6", "day");
fs.mkdirSync(DEST, { recursive: true });
let totales = 0;
for (const z of ["0", "1", "2", "3", "4", "5"]) {
  const src = path.join(origen, z);
  const dst = path.join(DEST, z);
  if (!fs.existsSync(src)) throw new Error(`falta la carpeta de zoom ${z} en el clon`);
  if (!fs.existsSync(dst)) fs.cpSync(src, dst, { recursive: true });
  totales += fs.readdirSync(dst).length;
  console.log(`z${z}: ${fs.readdirSync(dst).length} teselas`);
}
const lic = path.join(CACHE, "LICENSE-DATA");
if (fs.existsSync(lic)) fs.copyFileSync(lic, path.join(DEST, "LICENSE-DATA.txt"));
console.log(JSON.stringify({ total: totales, destino: DEST }));
