import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Articulo } from "@/components/Articulo";
import { leerPieza, leerPiezas } from "@/lib/contenido";

export const dynamicParams = false;

export function generateStaticParams() {
  return leerPiezas("historia").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const pieza = leerPieza("historia", slug);
  if (!pieza) return { title: "Pieza no encontrada" };
  return {
    title: pieza.meta.titulo,
    description: pieza.meta.resumen,
    openGraph: { title: pieza.meta.titulo, description: pieza.meta.resumen, type: "article" },
  };
}

export default async function PaginaHistoriaPieza({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pieza = leerPieza("historia", slug);
  if (!pieza) notFound();
  return <Articulo pieza={pieza} />;
}
