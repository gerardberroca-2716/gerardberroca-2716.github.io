import { describe, expect, it } from "vitest";
import { buscar, normalizar } from "@/lib/buscar";
import type { FilaBusqueda } from "@/lib/tipos";

const filas: FilaBusqueda[] = [
  ["atm-001", "atm", 10, 20, "Cajero del Banco de Vice", "Vice City"],
  ["card-001", "card", 30, 40, "Cromo de los Deliciosos", "Vice Beach"],
  ["stunt-001", "stunt-jump", 50, 60, "Salto del puente de Leónida", "Hamlet"],
];
const kinds = { atm: "Cajeros automáticos", card: "Cartas coleccionables", "stunt-jump": "Saltos acrobáticos" };

describe("normalizar", () => {
  it("quita acentos y mayúsculas", () => {
    expect(normalizar("  Leónida  CAÑÓN ")).toBe("leonida canon");
  });
});

describe("buscar", () => {
  it("encuentra por nombre sin acento", () => {
    const r = buscar(filas, "leonida", kinds);
    expect(r.map((f) => f[0])).toEqual(["stunt-001"]);
  });

  it("requiere todos los tokens y cruza zona y categoría", () => {
    expect(buscar(filas, "vice city", kinds).map((f) => f[0])).toEqual(["atm-001"]);
    expect(buscar(filas, "cajeros banco", kinds).map((f) => f[0])).toEqual(["atm-001"]);
    expect(buscar(filas, "salto vice", kinds)).toHaveLength(0);
  });

  it("prioriza nombres que empiezan por la consulta", () => {
    const r = buscar(filas, "cajero", kinds);
    expect(r[0][0]).toBe("atm-001");
  });

  it("consulta vacía devuelve nada y respeta el límite", () => {
    expect(buscar(filas, "   ", kinds)).toEqual([]);
    expect(buscar(filas, "vice", kinds, 1)).toHaveLength(1);
  });
});
