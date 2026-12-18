import type { Metadata } from "next";
import Link from "next/link";
import { leerPiezas, minutosLectura } from "@/lib/contenido";

export const metadata: Metadata = {
  title: "Historia de GTA 6",
  description:
    "Leónida, Vice City, Jason y Lucía: la historia de GTA 6 contada en español, con fuentes y con aviso de spoilers.",
};

export default function PaginaHistoria() {
  const piezas = leerPiezas("historia");
  return (
    <main className="contenedor-estrecho seccion">
      <p className="hero-etiqueta">Historia</p>
      <h1 className="seccion-titulo">El mundo de GTA 6</h1>
      <p className="seccion-intro">
        Leónida, Vice City y sus protagonistas. Piezas con fuentes; las que hablan de la trama llevan aviso de
        spoilers.
      </p>
      {piezas.length === 0 ? (
        <p style={{ color: "var(--texto-2)" }}>Estamos preparando las primeras piezas de historia.</p>
      ) : (
        <div className="lista-piezas">
          {piezas.map((p) => (
            <article key={p.slug} className="tarjeta">
              <div className="pieza-fila">
                <h3>
                  <Link prefetch={false} href={`/historia/${p.slug}/`}>{p.meta.titulo}</Link>
                </h3>
                <span className="pieza-meta">
                  {p.meta.spoilers ? "Con spoilers · " : ""}
                  {minutosLectura(p.cuerpo)} min
                </span>
              </div>
              <p style={{ marginTop: "0.35rem" }}>{p.meta.resumen}</p>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
