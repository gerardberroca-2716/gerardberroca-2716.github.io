// Tipos compartidos de GTAll6 (datos generados por scripts/preparar-datos.mjs).

export type Grupo = { id: string; nombre: string };

export type Tipo = {
  id: string;
  nombre: string;
  grupo: string;
  color: string;
  icono: string;
  total: number;
  destacado?: boolean;
};

export type Fuente = {
  nombre: string;
  url: string;
  repo?: string;
  licencia: string;
  nota?: string;
};

export type Indice = {
  version: number;
  generado: string;
  fuente: Fuente;
  grupos: Grupo[];
  tipos: Tipo[];
  total: number;
};

/** [id, x, y(arriba=1024-y), nombre, tipo, descripcion, area, confianza, edicion, screenshot(url o ""), fuentes[]] */
export type Punto = [string, number, number, string, string, string, string, 0 | 1, string, string, string[]];

/** [id, kind, x, y, nombre, area] */
export type FilaBusqueda = [string, string, number, number, string, string];
