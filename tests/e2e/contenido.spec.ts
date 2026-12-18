import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

function contarMdx(seccion: string): number {
  return fs.readdirSync(path.join(process.cwd(), "content", seccion)).filter((f) => f.endsWith(".mdx")).length;
}

test.describe("contenido", () => {
  test("home → mapa → guías → historia → acerca", async ({ page }) => {
    const nGuias = contarMdx("guias");
    const nHistoria = contarMdx("historia");
    await page.goto("/");
    await expect(page.locator("h1")).toContainText(/GTA 6/i);
    await page.getByRole("link", { name: /abrir el mapa interactivo/i }).click();
    await expect(page).toHaveURL(/\/mapa\/$/);
    await expect(page.locator(".leaflet-container")).toBeVisible();

    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("link", { name: "Guías" }).click();
    await expect(page).toHaveURL(/\/guias\/$/);
    const guias = page.locator(".lista-piezas .tarjeta h3 a");
    await expect(guias).toHaveCount(nGuias);
    await guias.first().click();
    await expect(page.locator("article.prosa h2").first()).toBeVisible();
    await expect(page.locator(".fuentes li").first()).toBeVisible();
    await expect(page.locator(".articulo-cabecera h1")).toBeVisible();

    await nav.getByRole("link", { name: "Historia" }).click();
    await expect(page).toHaveURL(/\/historia\/$/);
    await expect(page.locator(".lista-piezas .tarjeta")).toHaveCount(nHistoria);
    const tarjetaSpoilers = page.locator(".lista-piezas .tarjeta").filter({ hasText: "Con spoilers" });
    if ((await tarjetaSpoilers.count()) > 0) {
      await tarjetaSpoilers.first().locator("h3 a").click();
      await expect(page.locator(".aviso-spoiler")).toBeVisible();
    } else {
      await page.locator(".lista-piezas .tarjeta h3 a").first().click();
      await expect(page.locator(".articulo-cabecera h1")).toBeVisible();
    }

    await nav.getByRole("link", { name: "Acerca" }).click();
    await expect(page).toHaveURL(/\/acerca\/$/);
    await expect(page.locator("main")).toContainText("Open GTA 6 Map");
    await expect(page.locator("main")).toContainText("no está afiliada");
  });
});
