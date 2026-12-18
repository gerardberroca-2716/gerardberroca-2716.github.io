import type { FilaBusqueda, Indice, Punto } from "./tipos";

const cache = new Map<string, Promise<unknown>>();

function cargarJson<T>(url: string): Promise<T> {
  let p = cache.get(url) as Promise<T> | undefined;
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`No se pudo cargar ${url} (HTTP ${r.status})`);
      return r.json() as Promise<T>;
    });
    cache.set(url, p);
    p.catch(() => cache.delete(url));
  }
  return p;
}

export const cargarIndice = () => cargarJson<Indice>("/datos/indice.json");
export const cargarBusqueda = () => cargarJson<FilaBusqueda[]>("/datos/busqueda.json");
export const cargarPuntos = (kind: string) => cargarJson<Punto[]>(`/datos/puntos/${kind}.json`);

export function limpiarCacheDatos() {
  cache.clear();
}

/** Convierte la tupla Punto en objeto legible. */
export function aObjeto(p: Punto) {
  return {
    id: p[0],
    x: p[1],
    y: p[2],
    nombre: p[3],
    tipo: p[4],
    descripcion: p[5],
    area: p[6],
    comunidad: p[7] === 1,
    edicion: p[8],
  };
}
