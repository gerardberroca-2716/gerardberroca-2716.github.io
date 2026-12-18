import type { MetadataRoute } from "next";
import { leerPiezas } from "@/lib/contenido";

export const dynamic = "force-static";

const BASE = "https://gtall6.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const fecha = new Date();
  const estaticas: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: fecha, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/mapa/`, lastModified: fecha, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE}/guias/`, lastModified: fecha, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/historia/`, lastModified: fecha, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/acerca/`, lastModified: fecha, changeFrequency: "monthly", priority: 0.3 },
  ];
  const guias = leerPiezas("guias").map((p) => ({
    url: `${BASE}/guias/${p.slug}/`,
    lastModified: p.meta.actualizado ? new Date(p.meta.actualizado) : fecha,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));
  const historia = leerPiezas("historia").map((p) => ({
    url: `${BASE}/historia/${p.slug}/`,
    lastModified: p.meta.actualizado ? new Date(p.meta.actualizado) : fecha,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));
  return [...estaticas, ...guias, ...historia];
}
