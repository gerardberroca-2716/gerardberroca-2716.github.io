// Valida los datos generados en public/datos. Uso: pnpm datos:validar
import fs from "node:fs";
import path from "node:path";
import { esquemaFilaBusqueda, esquemaIndice, esquemaPunto } from "../src/lib/esquema";

const DIR = path.join(process.cwd(), "public", "datos");
const errores: string[] = [];

function leer<T>(rel: string): T {
  return JSON.parse(fs.readFileSync(path.join(DIR, rel), "utf-8")) as T;
}

const indiceCrudo = leer<unknown>("indice.json");
const rIndice = esquemaIndice.safeParse(indiceCrudo);
if (!rIndice.success) {
  console.error("indice.json inválido:", rIndice.error.issues.slice(0, 5));
  process.exit(1);
}
const indice = rIndice.data;
const idsTipos = new Set(indice.tipos.map((t) => t.id));

let totalPuntos = 0;
const ids = new Set<string>();
for (const tipo of indice.tipos) {
  const archivo = path.join(DIR, "puntos", `${tipo.id}.json`);
  if (!fs.existsSync(archivo)) {
    errores.push(`falta el archivo de puntos para "${tipo.id}"`);
    continue;
  }
  const filas: unknown = JSON.parse(fs.readFileSync(archivo, "utf-8"));
  if (!Array.isArray(filas)) {
    errores.push(`${tipo.id}.json no es un arreglo`);
    continue;
  }
  if (filas.length !== tipo.total) {
    errores.push(`${tipo.id}: total declara ${tipo.total} y el archivo tiene ${filas.length}`);
  }
  for (const fila of filas) {
    const r = esquemaPunto.safeParse(fila);
    if (!r.success) {
      errores.push(`${tipo.id}: fila inválida (${JSON.stringify(fila).slice(0, 60)})`);
      continue;
    }
    const p = r.data;
    if (p[1] !== undefined && ids.has(p[0])) errores.push(`id duplicado: ${p[0]}`);
    ids.add(p[0]);
    totalPuntos += 1;
  }
}

if (totalPuntos !== indice.total) errores.push(`total declara ${indice.total} y hay ${totalPuntos} puntos`);

const busqueda = leer<unknown[]>("busqueda.json");
if (!Array.isArray(busqueda)) {
  errores.push("busqueda.json no es un arreglo");
} else {
  if (busqueda.length !== indice.total) errores.push(`busqueda.json tiene ${busqueda.length} filas y el índice ${indice.total}`);
  let malas = 0;
  for (const fila of busqueda) {
    const r = esquemaFilaBusqueda.safeParse(fila);
    if (!r.success) malas += 1;
    else if (!idsTipos.has(r.data[1])) errores.push(`busqueda: categoría desconocida ${r.data[1]}`);
  }
  if (malas) errores.push(`busqueda.json: ${malas} filas inválidas`);
}

if (errores.length) {
  console.error(`DATOS INVÁLIDOS (${errores.length}):`);
  for (const e of errores.slice(0, 25)) console.error(" -", e);
  process.exit(1);
}
console.log(
  JSON.stringify({
    ok: true,
    tipos: indice.tipos.length,
    con_datos: indice.tipos.filter((t) => t.total > 0).length,
    puntos: totalPuntos,
    busqueda: busqueda.length,
  }),
);
