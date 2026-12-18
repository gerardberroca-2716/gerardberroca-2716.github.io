import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { esquemaFilaBusqueda, esquemaIndice, esquemaPunto } from "@/lib/esquema";

const DIR = path.join(process.cwd(), "public", "datos");

describe("datos generados", () => {
  const indice = esquemaIndice.parse(JSON.parse(fs.readFileSync(path.join(DIR, "indice.json"), "utf-8")));

  it("índice consistente", () => {
    expect(indice.version).toBe(1);
    expect(indice.total).toBeGreaterThan(1000);
    expect(indice.tipos.some((t) => t.destacado && t.total > 0)).toBe(true);
    expect(indice.fuente.licencia).toBe("CC BY 4.0");
    const suma = indice.tipos.reduce((a, t) => a + t.total, 0);
    expect(suma).toBe(indice.total);
  });

  it("cada categoría tiene archivo válido y cuadra con su total", () => {
    for (const t of indice.tipos) {
      const filas = JSON.parse(fs.readFileSync(path.join(DIR, "puntos", `${t.id}.json`), "utf-8"));
      expect(filas.length, t.id).toBe(t.total);
      if (filas.length > 0) expect(esquemaPunto.safeParse(filas[0]).success, t.id).toBe(true);
    }
  });

  it("el índice de búsqueda cubre todos los puntos", () => {
    const filas = JSON.parse(fs.readFileSync(path.join(DIR, "busqueda.json"), "utf-8"));
    expect(filas.length).toBe(indice.total);
    expect(esquemaFilaBusqueda.safeParse(filas[0]).success).toBe(true);
  });

  it("todos los puntos tienen categoría conocida e id único", () => {
    const ids = new Set(indice.tipos.map((t) => t.id));
    const vistos = new Set<string>();
    const filas = JSON.parse(fs.readFileSync(path.join(DIR, "busqueda.json"), "utf-8")) as string[][];
    for (const f of filas) {
      expect(ids.has(f[1])).toBe(true);
      expect(vistos.has(f[0])).toBe(false);
      vistos.add(f[0]);
    }
  });
});
