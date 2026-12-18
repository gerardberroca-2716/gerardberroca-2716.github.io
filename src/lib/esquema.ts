import { z } from "zod";

export const esquemaTipo = z.object({
  id: z.string().min(1),
  nombre: z.string().min(1),
  grupo: z.string().min(1),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  icono: z.string().min(1),
  total: z.number().int().min(0),
  destacado: z.boolean().optional(),
});

export const esquemaIndice = z.object({
  version: z.literal(1),
  generado: z.string().min(10),
  fuente: z.object({
    nombre: z.string().min(1),
    url: z.string().url(),
    repo: z.string().url().optional(),
    licencia: z.string().min(1),
    nota: z.string().optional(),
  }),
  grupos: z.array(z.object({ id: z.string().min(1), nombre: z.string().min(1) })),
  tipos: z.array(esquemaTipo),
  total: z.number().int().min(1),
});

/** [id, x, y, nombre, tipo, descripcion, area, confianza, edicion, screenshot, fuentes[]] */
export const esquemaPunto = z.tuple([
  z.string().min(1),
  z.number().min(0).max(1024),
  z.number().min(-1024).max(0),
  z.string().min(1),
  z.string(),
  z.string(),
  z.string(),
  z.union([z.literal(0), z.literal(1)]),
  z.string(),
  z.string(),
  z.array(z.string().url()),
]);

export const esquemaFilaBusqueda = z.tuple([
  z.string().min(1),
  z.string().min(1),
  z.number().min(0).max(1024),
  z.number().min(-1024).max(0),
  z.string().min(1),
  z.string(),
]);
