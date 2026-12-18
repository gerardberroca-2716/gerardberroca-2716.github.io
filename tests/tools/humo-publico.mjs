// Humo contra la URL pública (GitHub Pages): home → mapa → buscar → marcar → recargar → persiste + SW.
// Uso: node tests/tools/humo-publico.mjs [base]
import { chromium } from "@playwright/test";

const BASE = process.argv[2] || "https://gerardberroca-2716.github.io";
const navegador = await chromium.launch();
const ctx = await navegador.newContext({
  viewport: { width: 375, height: 812 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
});
const p = await ctx.newPage();
const errores = [];
p.on("pageerror", (e) => errores.push("pageerror: " + e.message.slice(0, 200)));
p.on("console", (m) => m.type() === "error" && errores.push("console: " + m.text().slice(0, 160)));
p.on("response", (r) => r.status() >= 400 && errores.push(`HTTP ${r.status()} ${r.url()}`));

await p.goto(BASE + "/", { waitUntil: "networkidle" });
const h1 = (await p.locator("h1").first().innerText()).slice(0, 60);
await p.getByRole("link", { name: /abrir el mapa interactivo/i }).click();
await p.waitForURL(/\/mapa\/$/);
await p.waitForSelector(".kind-fila");
const kinds = await p.locator(".kind-fila").count();

// abrir panel en móvil y buscar
await p.locator(".panel-asa").click();
await p.locator("#buscador-mapa").fill("cajero");
await p.waitForSelector(".buscador-resultados li button");
await p.locator(".buscador-resultados li button").first().click();
await p.waitForSelector(".ficha h2");
const nombre = (await p.locator(".ficha h2").innerText()).trim();
await p.getByRole("button", { name: /marcar encontrado/i }).click();
await p.waitForSelector("text=✓ Encontrado");

// recargar: el enlace directo ?p= abre la ficha y sigue encontrado
await p.reload({ waitUntil: "networkidle" });
await p.waitForSelector(".ficha h2");
const nombre2 = (await p.locator(".ficha h2").innerText()).trim();
const marcado = await p.getByRole("button", { name: /✓ encontrado/i }).isVisible();

await p.waitForTimeout(2500);
const sw = await p.evaluate(async () => {
  const reg = await navigator.serviceWorker?.getRegistration?.();
  return { soportado: "serviceWorker" in navigator, activo: Boolean(reg?.active), controlado: Boolean(navigator.serviceWorker?.controller) };
});

console.log(
  JSON.stringify(
    { base: BASE, homeH1: h1, kinds, ficha: nombre, fichaTrasRecarga: nombre2, persiste: marcado && nombre === nombre2, sw, errores },
    null,
    1,
  ),
);
await ctx.close();
await navegador.close();
