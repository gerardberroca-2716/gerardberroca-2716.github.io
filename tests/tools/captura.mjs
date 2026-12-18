// Captura rápida de pantallas + errores de consola. Uso: node tests/tools/captura.mjs [url] [carpeta]
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const url = process.argv[2] || "http://127.0.0.1:3100/mapa/";
const carpeta = process.argv[3] || "evidencia/preliminar";
fs.mkdirSync(carpeta, { recursive: true });

const navegador = await chromium.launch();
const errores = [];
for (const [nombre, viewport, movil] of [
  ["escritorio", { width: 1280, height: 800 }, false],
  ["movil", { width: 375, height: 812 }, true],
]) {
  const contexto = await navegador.newContext({ viewport, isMobile: movil, hasTouch: movil, deviceScaleFactor: movil ? 2 : 1 });
  const pagina = await contexto.newPage();
  pagina.on("console", (m) => {
    if (m.type() === "error") errores.push(`[${nombre}] ${m.text()}`);
  });
  pagina.on("pageerror", (e) => errores.push(`[${nombre}] pageerror: ${e.message}`));
  await pagina.goto(url, { waitUntil: "networkidle" });
  await pagina.waitForTimeout(2500);
  await pagina.screenshot({ path: path.join(carpeta, `${nombre}.png`) });
  const info = await pagina.evaluate(() => ({
    titulo: document.title,
    kinds: document.querySelectorAll(".kind-fila").length,
    canvas: document.querySelectorAll("canvas").length,
    texto: document.body.innerText.slice(0, 200).replace(/\n+/g, " | "),
  }));
  console.log(nombre, JSON.stringify(info));
  await contexto.close();
}
await navegador.close();
console.log("errores consola:", errores.length);
for (const e of errores.slice(0, 12)) console.log("  ", e);
