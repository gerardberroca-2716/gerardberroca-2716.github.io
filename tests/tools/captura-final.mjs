// Capturas finales para el informe. Uso: node tests/tools/captura-final.mjs
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE || "http://127.0.0.1:3100";
const DIR = "evidencia/final";
fs.mkdirSync(DIR, { recursive: true });

const navegador = await chromium.launch();

// ----- escritorio -----
{
  const ctx = await navegador.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.screenshot({ path: path.join(DIR, "01-home-escritorio.png") });

  await p.goto(BASE + "/mapa/", { waitUntil: "networkidle" });
  await p.waitForTimeout(1800);
  await p.screenshot({ path: path.join(DIR, "02-mapa-escritorio.png") });

  await p.locator("#buscador-mapa").fill("cajero");
  await p.waitForSelector(".buscador-resultados li button");
  await p.locator(".buscador-resultados li button").first().click();
  await p.waitForSelector(".ficha h2");
  await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(DIR, "03-mapa-ficha-escritorio.png") });

  await p.goto(BASE + "/guias/primeros-pasos-en-leonida/", { waitUntil: "networkidle" });
  await p.screenshot({ path: path.join(DIR, "04-guia-escritorio.png") });
  await ctx.close();
}

// ----- móvil 375×812 -----
{
  const ctx = await navegador.newContext({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const p = await ctx.newPage();
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.screenshot({ path: path.join(DIR, "05-home-movil.png") });

  await p.goto(BASE + "/mapa/", { waitUntil: "networkidle" });
  await p.waitForTimeout(1800);
  await p.screenshot({ path: path.join(DIR, "06-mapa-movil-colapsado.png") });

  await p.locator(".panel-asa").click();
  await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(DIR, "07-mapa-movil-panel.png") });

  await p.locator("#buscador-mapa").fill("cajero");
  await p.waitForSelector(".buscador-resultados li button");
  await p.locator(".buscador-resultados li button").first().click();
  await p.waitForSelector(".ficha h2");
  await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(DIR, "08-mapa-movil-ficha.png") });
  await ctx.close();
}

await navegador.close();
console.log("capturas en", DIR);
