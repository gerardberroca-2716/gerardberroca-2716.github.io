import { expect, test } from "@playwright/test";

test.describe("contenido", () => {
  test("home → mapa → guías → historia → acerca", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText(/GTA 6/i);
    await page.getByRole("link", { name: /abrir el mapa interactivo/i }).click();
    await expect(page).toHaveURL(/\/mapa\/$/);
    await expect(page.locator(".leaflet-container")).toBeVisible();

    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("link", { name: "Guías" }).click();
    await expect(page).toHaveURL(/\/guias\/$/);
    const guias = page.locator(".lista-piezas .tarjeta h3 a");
    await expect(guias).toHaveCount(3);
    await guias.first().click();
    await expect(page.locator("article.prosa h2").first()).toBeVisible();
    await expect(page.locator(".fuentes li").first()).toBeVisible();
    await expect(page.locator(".articulo-cabecera h1")).toBeVisible();

    await nav.getByRole("link", { name: "Historia" }).click();
    await expect(page).toHaveURL(/\/historia\/$/);
    await expect(page.locator(".lista-piezas .tarjeta")).toHaveCount(2);
    await page.locator(".lista-piezas .tarjeta h3 a").last().click();
    await expect(page.locator(".aviso-spoiler")).toBeVisible();

    await nav.getByRole("link", { name: "Acerca" }).click();
    await expect(page).toHaveURL(/\/acerca\/$/);
    await expect(page.locator("main")).toContainText("Open GTA 6 Map");
    await expect(page.locator("main")).toContainText("no está afiliada");
  });
});
