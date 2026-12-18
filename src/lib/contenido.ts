import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type FuenteContenido = { titulo: string; url: string };

export type MetaPieza = {
  titulo: string;
  resumen: string;
  fecha: string;
  actualizado?: string;
  spoilers?: boolean;
  destacada?: boolean;
  fuentes?: FuenteContenido[];
};

export type Seccion = "guias" | "historia";

export type Pieza = {
  seccion: Seccion;
  slug: string;
  meta: MetaPieza;
  cuerpo: string;
};

const DIR_CONTENIDO = path.join(process.cwd(), "content");

export function leerPiezas(seccion: Seccion): Pieza[] {
  const dir = path.join(DIR_CONTENIDO, seccion);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => leerPieza(seccion, f.replace(/\.mdx$/, "")))
    .filter((p): p is Pieza => p !== null)
    .sort((a, b) => (a.meta.fecha < b.meta.fecha ? 1 : -1));
}

export function leerPieza(seccion: Seccion, slug: string): Pieza | null {
  const archivo = path.join(DIR_CONTENIDO, seccion, `${slug}.mdx`);
  if (!fs.existsSync(archivo)) return null;
  const crudo = fs.readFileSync(archivo, "utf-8");
  const { data, content } = matter(crudo);
  const meta = data as MetaPieza;
  return {
    seccion,
    slug,
    meta: {
      titulo: meta.titulo ?? slug,
      resumen: meta.resumen ?? "",
      fecha: meta.fecha ?? "",
      actualizado: meta.actualizado,
      spoilers: Boolean(meta.spoilers),
      destacada: Boolean(meta.destacada),
      fuentes: Array.isArray(meta.fuentes) ? meta.fuentes : [],
    },
    cuerpo: content,
  };
}

/** Minutos de lectura aproximados (200 palabras/min). */
export function minutosLectura(cuerpo: string): number {
  const palabras = cuerpo.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(palabras / 200));
}
