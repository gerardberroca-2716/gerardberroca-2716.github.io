// Mide "Activar todas" (51 categorías, 9.305 marcadores) en escritorio y móvil 375×812.
// Espera hasta que la UI informa "Mostrando N puntos" y desaparece el chip "Dibujando …".
import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE || "http://127.0.0.1:3100";
const indice = JSON.parse(fs.readFileSync("public/datos/indice.json", "utf-8"));
const TOTAL = indice.total;

const navegador = await chromium.launch();
for (const [nombre, opts] of [
  ["escritorio", { viewport: { width: 1280, height: 800 } }],
  ["movil", { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }],
]) {
  const ctx = await navegador.newContext(opts);
  const p = await ctx.newPage();
  await p.goto(BASE + "/mapa/", { waitUntil: "networkidle" });
  await p.waitForSelector(".kind-fila");
  await p.getByRole("button", { name: "Desactivar todas", exact: true }).click();
  await p.waitForFunction(() => (document.querySelector(".panel-cuerpo")?.textContent || "").includes("Mostrando"));

  const t0 = Date.now();
  await p.getByRole("button", { name: "Activar todas", exact: true }).click();
  const msHilo = await p.evaluate(
    () =>
      new Promise((res) => {
        const t = performance.now();
        requestAnimationFrame(() => requestAnimationFrame(() => res(Math.round(performance.now() - t))));
      }),
  );
  await p.waitForFunction(
    (total) => {
      const texto = document.querySelector(".panel-cuerpo")?.textContent || "";
      const sinDibujando = !texto.includes("Dibujando");
      const m = texto.match(/Mostrando\s+([\d.]+)\s+puntos/);
      const n = m ? Number(m[1].replace(/\./g, "")) : -1;
      return sinDibujando && n === total;
    },
    TOTAL,
    { timeout: 180_000 },
  );
  const msTotal = Date.now() - t0;
  await p.waitForTimeout(1500);
  const info = await p.evaluate(() => {
    const clusters = [...document.querySelectorAll(".cluster-icono span")].map((e) => Number((e.textContent || "").replace(/\./g, "")));
    return { clusters: clusters.length, sumaClusters: clusters.reduce((a, b) => a + b, 0) };
  });
  console.log(nombre, JSON.stringify({ msHastaUiLibre: msHilo, msHastaTerminarDibujo: msTotal, ...info }));
  await ctx.close();
}
await navegador.close();
