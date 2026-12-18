import { beforeEach, describe, expect, it } from "vitest";
import { contarEncontrados, contarFavoritos, esquemaExportacion, useProgreso, VERSION_PROGRESO } from "@/lib/progreso";

const s = () => useProgreso.getState();

describe("store de progreso", () => {
  beforeEach(() => s().resetear());

  it("marca y desmarca encontrado", () => {
    s().marcarEncontrado("atm-001");
    expect(s().puntos["atm-001"]).toEqual({ e: true });
    s().marcarEncontrado("atm-001");
    expect(s().puntos["atm-001"]).toBeUndefined();
    s().marcarEncontrado("atm-002", true);
    expect(s().puntos["atm-002"]).toEqual({ e: true });
  });

  it("combina encontrado, favorito y nota sin perder datos", () => {
    s().marcarEncontrado("x-1");
    s().toggleFavorito("x-1");
    s().setNota("x-1", "Está junto al muelle");
    expect(s().puntos["x-1"]).toEqual({ e: true, f: true, n: "Está junto al muelle" });
    s().setNota("x-1", "   ");
    expect(s().puntos["x-1"]).toEqual({ e: true, f: true });
    s().toggleFavorito("x-1");
    s().marcarEncontrado("x-1");
    expect(s().puntos["x-1"]).toBeUndefined();
    expect(contarEncontrados(s().puntos)).toBe(0);
  });

  it("cuenta encontrados y favoritos", () => {
    s().marcarEncontrado("a");
    s().marcarEncontrado("b");
    s().toggleFavorito("b");
    s().toggleFavorito("c");
    expect(contarEncontrados(s().puntos)).toBe(2);
    expect(contarFavoritos(s().puntos)).toBe(2);
  });

  it("exporta e importa de ida y vuelta", () => {
    s().marcarEncontrado("cajero-1");
    s().setNota("cajero-1", "nota de prueba");
    s().toggleFavorito("cajero-2");
    const json = s().exportar();
    const parsed = JSON.parse(json);
    expect(parsed.app).toBe("gtall6");
    expect(esquemaExportacion.safeParse(parsed).success).toBe(true);
    s().resetear();
    expect(s().puntos).toEqual({});
    const r = s().importar(json);
    expect(r).toEqual({ ok: true, importados: 2 });
    expect(s().puntos["cajero-1"]).toEqual({ e: true, n: "nota de prueba" });
    expect(s().puntos["cajero-2"]).toEqual({ f: true });
  });

  it("rechaza archivos inválidos con mensaje", () => {
    expect(s().importar("no es json")).toMatchObject({ ok: false });
    expect(s().importar(JSON.stringify({ hola: 1 }))).toMatchObject({ ok: false });
    expect(
      s().importar(JSON.stringify({ app: "gtall6", version: 99, exportado: "x", puntos: {} })),
    ).toMatchObject({ ok: false });
    expect(s().puntos).toEqual({});
  });

  it("versión de esquema exportada es la vigente", () => {
    expect(JSON.parse(s().exportar()).version).toBe(VERSION_PROGRESO);
  });
});
