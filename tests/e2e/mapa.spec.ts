import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const indice = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "datos", "indice.json"), "utf-8"));
const KINDS_CON_DATOS = indice.tipos.filter((t: { total: number }) => t.total > 0).length;
const TOTAL = indice.total as number;

async function cifraMostrada(page: import("@playwright/test").Page): Promise<number> {
  const texto = await page.locator(".panel-cuerpo").innerText();
  const m = texto.match(/Mostrando\s+([\d.]+)\s+puntos/);
  return m ? Number(m[1].replace(/\./g, "")) : -1;
}

/** En móvil el panel arranca colapsado (solo asa): hay que abrirlo antes de usar el buscador. */
async function abrirPanel(page: import("@playwright/test").Page) {
  const asa = page.locator(".panel-asa");
  if (await asa.isVisible()) {
    const abierto = await page.locator(".panel").evaluate((el) => el.classList.contains("abierto"));
    if (!abierto) await asa.click();
    await expect(page.locator(".panel")).toHaveClass(/abierto/);
    await expect(page.locator("#buscador-mapa")).toBeVisible();
  }
}

test.describe("mapa interactivo", () => {
  test("abre sin login y permite buscar, marcar y persistir el progreso", async ({ page }) => {
    await page.goto("/mapa/");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    await expect(page.locator(".kind-fila")).toHaveCount(KINDS_CON_DATOS);
    await expect(page.locator(".panel-cuerpo")).not.toContainText(/iniciar sesión|log in|sign in|crear cuenta/i);

    await abrirPanel(page);
    const buscador = page.locator("#buscador-mapa");
    await buscador.fill("cajero");
    await expect(page.locator(".buscador-resultados li").first()).toBeVisible();
    await page.locator(".buscador-resultados li button").first().click();

    await expect(page.locator(".ficha h2")).toBeVisible();
    const nombre = (await page.locator(".ficha h2").innerText()).trim();
    expect(nombre.length).toBeGreaterThan(2);

    await page.getByRole("button", { name: /marcar encontrado/i }).click();
    await expect(page.getByRole("button", { name: /✓ encontrado/i })).toBeVisible();
    await expect(page.locator(".ficha")).toContainText("Open GTA 6 Map");

    // recarga: el progreso sigue ahí
    await page.reload();
    await expect(page.locator(".panel")).toBeVisible();
    await abrirPanel(page);
    await page.locator("#buscador-mapa").fill(nombre);
    await page.locator(".buscador-resultados li button").first().click();
    await expect(page.locator(".ficha h2")).toHaveText(nombre);
    await expect(page.getByRole("button", { name: /✓ encontrado/i })).toBeVisible();

    // favorito y nota
    await page.getByRole("button", { name: /favorito/i }).click();
    await expect(page.getByRole("button", { name: /★ favorito/i })).toBeVisible();
    await page.locator("#nota-punto").fill("probar en la próxima sesión");
    await page.reload();
    await abrirPanel(page);
    await page.locator("#buscador-mapa").fill(nombre);
    await page.locator(".buscador-resultados li button").first().click();
    await expect(page.locator("#nota-punto")).toHaveValue("probar en la próxima sesión");
  });

  test("enlace directo ?p=id abre la ficha del punto sin iniciar sesión", async ({ page }) => {
    await page.goto("/mapa/?p=clothing-001");
    await expect(page.locator(".ficha h2")).toBeVisible();
    await expect(page).toHaveURL(/p=clothing-001/);
  });

  test("activar y desactivar todas las categorías", async ({ page }) => {
    await page.goto("/mapa/");
    await expect(page.locator(".kind-fila")).toHaveCount(KINDS_CON_DATOS);
    await page.getByRole("button", { name: "Desactivar todas", exact: true }).click();
    await expect.poll(() => cifraMostrada(page)).toBe(0);
    await page.getByRole("button", { name: "Activar todas", exact: true }).click();
    await expect.poll(() => cifraMostrada(page)).toBe(TOTAL);
  });

  test("exporta el progreso como archivo JSON", async ({ page }) => {
    await page.goto("/mapa/?p=clothing-001");
    await expect(page.locator(".ficha h2")).toBeVisible();
    await page.getByRole("button", { name: /marcar encontrado/i }).click();
    await page.getByRole("button", { name: /volver a la lista/i }).click();
    await page.getByRole("button", { name: /mi progreso/i }).click();
    const [descarga] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /exportar archivo/i }).click(),
    ]);
    expect(descarga.suggestedFilename()).toBe("gtall6-progreso.json");
    const ruta = await descarga.path();
    const fs = await import("node:fs");
    const datos = JSON.parse(fs.readFileSync(ruta!, "utf-8"));
    expect(datos.app).toBe("gtall6");
    expect(datos.puntos["clothing-001"]).toBeTruthy();
    expect(await page.locator(".modal").count()).toBe(1);
    await expect(page.locator(".modal")).toContainText("exportado");
  });
});
