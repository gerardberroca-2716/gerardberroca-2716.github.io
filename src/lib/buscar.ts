import type { FilaBusqueda } from "./tipos";

/** Minúsculas, sin acentos, sin espacios sobrantes. */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Busca por tokens (todos deben aparecer) en nombre, zona y nombre de categoría.
 * Devuelve primero las coincidencias cuyo nombre empieza por la consulta.
 */
export function buscar(
  filas: FilaBusqueda[],
  consulta: string,
  nombresKind: Record<string, string> = {},
  limite = 30,
): FilaBusqueda[] {
  const q = normalizar(consulta);
  if (!q) return [];
  const tokens = q.split(" ").filter(Boolean);
  const encontrados: { fila: FilaBusqueda; puntaje: number }[] = [];
  for (const fila of filas) {
    const nombre = normalizar(fila[4]);
    const texto = `${nombre} ${normalizar(fila[5])} ${normalizar(nombresKind[fila[1]] ?? "")}`;
    if (!tokens.every((t) => texto.includes(t))) continue;
    const puntaje = nombre.startsWith(q) ? 2 : nombre.includes(q) ? 1 : 0;
    encontrados.push({ fila, puntaje });
  }
  encontrados.sort((a, b) => b.puntaje - a.puntaje);
  return encontrados.slice(0, limite).map((r) => r.fila);
}
