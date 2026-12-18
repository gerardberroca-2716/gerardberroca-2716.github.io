// Genera los iconos PNG del PWA (192, 512, maskable 512) renderizando un SVG con Chromium.
// Uso: node scripts/iconos.mjs
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const salida = path.join(process.cwd(), "public", "iconos");
fs.mkdirSync(salida, { recursive: true });

function svg(tam, margen = 0) {
  const s = tam;
  const r = s * 0.2;
  const m = margen * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1b0f45"/>
      <stop offset="1" stop-color="#07040f"/>
    </linearGradient>
    <linearGradient id="sol" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ff3d8b"/>
      <stop offset="0.55" stop-color="#ff8a4c"/>
      <stop offset="1" stop-color="#ffc857"/>
    </linearGradient>
    <radialGradient id="brillo" cx="0.72" cy="0.2" r="0.7">
      <stop offset="0" stop-color="#ff3d8b" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#ff3d8b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="brillo2" cx="0.15" cy="0.95" r="0.6">
      <stop offset="0" stop-color="#2fe3ff" stop-opacity="0.32"/>
      <stop offset="1" stop-color="#2fe3ff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x="0" y="0" width="${s}" height="${s}" rx="${margen ? 0 : r}" fill="url(#bg)"/>
  <rect x="0" y="0" width="${s}" height="${s}" rx="${margen ? 0 : r}" fill="url(#brillo)"/>
  <rect x="0" y="0" width="${s}" height="${s}" rx="${margen ? 0 : r}" fill="url(#brillo2)"/>
  <g transform="translate(${s / 2} ${s / 2})">
    <circle cx="0" cy="${-s * 0.02}" r="${s * (0.36 - m / s) * 0.92}" fill="url(#sol)" opacity="0.95"/>
    <path d="M ${-s * 0.44} ${s * 0.2} L ${s * 0.44} ${s * 0.2}" stroke="#07040f" stroke-width="${s * 0.035}" stroke-linecap="round"/>
    <path d="M ${-s * 0.36} ${s * 0.28} L ${s * 0.36} ${s * 0.28}" stroke="#07040f" stroke-width="${s * 0.022}" stroke-linecap="round" opacity="0.8"/>
    <text x="0" y="${s * 0.075}" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="${s * 0.34}" fill="#ffffff" letter-spacing="-2">G6</text>
  </g>
  <rect x="${s * 0.04}" y="${s * 0.04}" width="${s * 0.92}" height="${s * 0.92}" rx="${s * 0.17}" fill="none" stroke="#ffffff" stroke-opacity="0.14" stroke-width="${s * 0.012}"/>
</svg>`;
}

const navegador = await chromium.launch();
const pagina = await navegador.newPage();
for (const [archivo, tam, margen] of [
  ["icono-192.png", 192, 0],
  ["icono-512.png", 512, 0],
  ["icono-maskable-512.png", 512, 0.12],
]) {
  await pagina.setViewportSize({ width: tam, height: tam });
  await pagina.setContent(`<html><body style="margin:0;background:transparent">${svg(tam, margen)}</body></html>`);
  await pagina.screenshot({ path: path.join(salida, archivo), omitBackground: true, clip: { x: 0, y: 0, width: tam, height: tam } });
  console.log("escrito", archivo);
}
// favicon (32px) y apple-touch (180)
await pagina.setViewportSize({ width: 180, height: 180 });
await pagina.setContent(`<html><body style="margin:0;background:transparent">${svg(180, 0)}</body></html>`);
await pagina.screenshot({ path: path.join(process.cwd(), "public", "apple-touch-icon.png"), omitBackground: true, clip: { x: 0, y: 0, width: 180, height: 180 } });
await navegador.close();
console.log("iconos listos en", salida);
