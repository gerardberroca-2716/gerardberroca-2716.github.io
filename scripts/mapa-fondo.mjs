// Genera public/geo/fondo.png (2048×2048): mapa base vectorial propio rasterizado una vez.
// Fuente: .cache/gta6/base.json (Open GTA 6 Map, CC BY 4.0; adaptado). Uso: node scripts/mapa-fondo.mjs
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const raiz = process.cwd();
const archivoBase = path.join(raiz, ".cache", "gta6", "base.json");
const salida = path.join(raiz, "public", "geo", "fondo.webp");
if (!fs.existsSync(archivoBase)) {
  console.error("Falta .cache/gta6/base.json: corre antes `node scripts/preparar-datos.mjs`");
  process.exit(1);
}
const base = JSON.parse(fs.readFileSync(archivoBase, "utf-8"));

const TAM = 2048;
const S = TAM / 1024;
const py = (y) => (1024 - y) * S; // base.json ya trae y invertida (arriba=1024)

const html = `<!doctype html><html><body style="margin:0;background:#081d36">
<canvas id="c" width="${TAM}" height="${TAM}"></canvas>
<script>
const base = ${JSON.stringify(base)};
const S = ${S};
const py = (y) => (1024 - y) * S;
const c = document.getElementById("c");
const g = c.getContext("2d");
g.fillStyle = "#081d36"; g.fillRect(0, 0, c.width, c.height);

function poligonos(polys, color, opacidad = 1) {
  g.fillStyle = color; g.globalAlpha = opacidad;
  for (const poly of polys) {
    g.beginPath();
    for (const ring of poly) {
      ring.forEach(([x, y], i) => { const px = x * S, yy = py(y); if (i === 0) g.moveTo(px, yy); else g.lineTo(px, yy); });
      g.closePath();
    }
    g.fill("evenodd");
  }
  g.globalAlpha = 1;
}
function lineas(lineas, color, ancho, opacidad, dash = []) {
  g.strokeStyle = color; g.lineWidth = ancho; g.globalAlpha = opacidad; g.setLineDash(dash); g.lineJoin = "round"; g.lineCap = "round";
  for (const coords of lineas) {
    g.beginPath();
    coords.forEach(([x, y], i) => { const px = x * S, yy = py(y); if (i === 0) g.moveTo(px, yy); else g.lineTo(px, yy); });
    g.stroke();
  }
  g.setLineDash([]); g.globalAlpha = 1;
}

poligonos(base.capas.shallow || [], "#0e3558", 0.95);
poligonos(base.capas.sand || [], "#7a65a3", 0.92);
poligonos(base.capas.park || [], "#1f6b49", 0.95);
poligonos(base.capas.urban || [], "#33427c", 0.95);
poligonos(base.capas.paved || [], "#46548c", 0.95);
poligonos(base.tierra || [], "#2a3a6e", 1);
g.strokeStyle = "#7d9be6"; g.lineWidth = 2; g.globalAlpha = 0.9;
for (const poly of base.tierra || []) {
  g.beginPath();
  for (const ring of poly) { ring.forEach(([x, y], i) => { const px = x * S, yy = py(y); if (i === 0) g.moveTo(px, yy); else g.lineTo(px, yy); }); g.closePath(); }
  g.stroke();
}
g.globalAlpha = 1;

// distritos
g.strokeStyle = "rgba(255,255,255,0.32)"; g.lineWidth = 2; g.setLineDash([12, 14]);
for (const d of base.distritos || []) {
  g.beginPath();
  for (const ring of d.anillos) { ring.forEach(([x, y], i) => { const px = x * S, yy = py(y); if (i === 0) g.moveTo(px, yy); else g.lineTo(px, yy); }); }
  g.stroke();
}
g.setLineDash([]);

const main = (base.vias || []).filter(([k]) => k === "main").map(([, c]) => c);
const highway = (base.vias || []).filter(([k]) => k === "highway").map(([, c]) => c);
lineas(main, "#9a8cf5", 1.6, 0.55);
lineas(highway, "#ff9ecb", 3, 0.85);
lineas(base.trenes || [], "#7f8cc4", 1.6, 0.55, [8, 10]);

window.__listo = true;
</script></body></html>`;

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: TAM, height: TAM }, deviceScaleFactor: 1 });
await pagina.setContent(html);
await pagina.waitForFunction("window.__listo === true");
fs.mkdirSync(path.dirname(salida), { recursive: true });
const dataUrl = await pagina.evaluate(() => document.getElementById("c").toDataURL("image/webp", 0.92));
fs.writeFileSync(salida, Buffer.from(dataUrl.split(",")[1], "base64"));
await navegador.close();
console.log("escrito", salida, (fs.statSync(salida).size / 1024).toFixed(0) + " KB");
