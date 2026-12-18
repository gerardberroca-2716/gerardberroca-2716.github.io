import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Articulo } from "@/components/Articulo";
import { leerPieza, leerPiezas } from "@/lib/contenido";

export const dynamicParams = false;

export function generateStaticParams() {
  return leerPiezas("guias").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const pieza = leerPieza("guias", slug);
  if (!pieza) return { title: "Guía no encontrada" };
  return {
    title: pieza.meta.titulo,
    description: pieza.meta.resumen,
    openGraph: { title: pieza.meta.titulo, description: pieza.meta.resumen, type: "article" },
  };
}

export default async function PaginaGuia({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pieza = leerPieza("guias", slug);
  if (!pieza) notFound();
  return <Articulo pieza={pieza} />;
}
