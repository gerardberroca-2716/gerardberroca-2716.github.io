"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { z } from "zod";

export type EntradaProgreso = { e?: boolean; f?: boolean; n?: string };

type Estado = {
  puntos: Record<string, EntradaProgreso>;
  marcarEncontrado: (id: string, valor?: boolean) => void;
  toggleFavorito: (id: string) => void;
  setNota: (id: string, nota: string) => void;
  importar: (json: string) => { ok: true; importados: number } | { ok: false; error: string };
  exportar: () => string;
  resetear: () => void;
};

export const VERSION_PROGRESO = 1;

const esquemaEntrada = z.object({
  e: z.boolean().optional(),
  f: z.boolean().optional(),
  n: z.string().max(2000).optional(),
});

export const esquemaExportacion = z.object({
  app: z.literal("gtall6"),
  version: z.literal(VERSION_PROGRESO),
  exportado: z.string(),
  puntos: z.record(z.string(), esquemaEntrada),
});

function almacenamiento(): Storage {
  if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  const memoria = new Map<string, string>();
  const falso = {
    getItem: (k: string) => memoria.get(k) ?? null,
    setItem: (k: string, v: string) => void memoria.set(k, v),
    removeItem: (k: string) => void memoria.delete(k),
    clear: () => memoria.clear(),
    key: (i: number) => Array.from(memoria.keys())[i] ?? null,
    get length() {
      return memoria.size;
    },
  };
  return falso as Storage;
}

function limpiarEntrada(entrada: EntradaProgreso | undefined): EntradaProgreso | undefined {
  if (!entrada) return undefined;
  const limpia: EntradaProgreso = {};
  if (entrada.e) limpia.e = true;
  if (entrada.f) limpia.f = true;
  const nota = (entrada.n ?? "").trim();
  if (nota) limpia.n = entrada.n;
  return Object.keys(limpia).length ? limpia : undefined;
}

export const useProgreso = create<Estado>()(
  persist(
    (set, get) => ({
      puntos: {},

      marcarEncontrado: (id, valor) =>
        set((s) => {
          const actual = s.puntos[id] ?? {};
          const nuevo = valor ?? !actual.e;
          const act = limpiarEntrada({ ...actual, e: nuevo || undefined });
          const puntos = { ...s.puntos };
          if (act) puntos[id] = act;
          else delete puntos[id];
          return { puntos };
        }),

      toggleFavorito: (id) =>
        set((s) => {
          const actual = s.puntos[id] ?? {};
          const act = limpiarEntrada({ ...actual, f: !actual.f || undefined });
          const puntos = { ...s.puntos };
          if (act) puntos[id] = act;
          else delete puntos[id];
          return { puntos };
        }),

      setNota: (id, nota) =>
        set((s) => {
          const actual = s.puntos[id] ?? {};
          const act = limpiarEntrada({ ...actual, n: nota });
          const puntos = { ...s.puntos };
          if (act) puntos[id] = act;
          else delete puntos[id];
          return { puntos };
        }),

      exportar: () =>
        JSON.stringify(
          {
            app: "gtall6",
            version: VERSION_PROGRESO,
            exportado: new Date().toISOString(),
            puntos: get().puntos,
          },
          null,
          2,
        ),

      importar: (json) => {
        let datos: unknown;
        try {
          datos = JSON.parse(json);
        } catch {
          return { ok: false, error: "El archivo no es un JSON válido." };
        }
        const r = esquemaExportacion.safeParse(datos);
        if (!r.success) {
          return { ok: false, error: "El archivo no tiene el formato de progreso de GTAll6 (app/version/puntos)." };
        }
        const limpios: Record<string, EntradaProgreso> = {};
        for (const [id, entrada] of Object.entries(r.data.puntos)) {
          const limpia = limpiarEntrada(entrada);
          if (limpia) limpios[id] = limpia;
        }
        set({ puntos: limpios });
        return { ok: true, importados: Object.keys(limpios).length };
      },

      resetear: () => set({ puntos: {} }),
    }),
    {
      name: "gtall6-progreso",
      version: VERSION_PROGRESO,
      storage: createJSONStorage(almacenamiento),
      partialize: (s) => ({ puntos: s.puntos }),
      // Sin cambios de forma todavía: si en el futuro version sube, aquí se transforma el estado viejo.
      migrate: (estado) => estado as { puntos: Record<string, EntradaProgreso> },
    },
  ),
);

export function contarEncontrados(puntos: Record<string, EntradaProgreso>): number {
  return Object.values(puntos).filter((p) => p.e).length;
}

export function contarFavoritos(puntos: Record<string, EntradaProgreso>): number {
  return Object.values(puntos).filter((p) => p.f).length;
}
