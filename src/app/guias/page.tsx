import type { Metadata } from "next";
import Link from "next/link";
import { leerPiezas, minutosLectura } from "@/lib/contenido";

export const metadata: Metadata = {
  title: "Guías de GTA 6 en español",
  description:
    "Guías propias de GTA 6 (Leonida): primeros pasos, cómo ganar dinero y cómo encarar el 100 %. Sin copias, con fuentes.",
};

export default function PaginaGuias() {
  const piezas = leerPiezas("guias");
  return (
    <main className="contenedor-estrecho seccion">
      <p className="hero-etiqueta">Guías</p>
      <h1 className="seccion-titulo">Guías para Leonida</h1>
      <p className="seccion-intro">
        Explicaciones en español, escritas por el equipo y con las fuentes a la vista. Lo que todavía no está
        confirmado se dice claramente.
      </p>
      {piezas.length === 0 ? (
        <p style={{ color: "var(--texto-2)" }}>Estamos escribiendo las primeras guías. Vuelve pronto.</p>
      ) : (
        <div className="lista-piezas">
          {piezas.map((p) => (
            <article key={p.slug} className="tarjeta">
              <div className="pieza-fila">
                <h3>
                  <Link prefetch={false} href={`/guias/${p.slug}/`}>{p.meta.titulo}</Link>
                </h3>
                <span className="pieza-meta">
                  {minutosLectura(p.cuerpo)} min · {p.meta.fecha}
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
