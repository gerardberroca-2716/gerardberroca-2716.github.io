import Link from "next/link";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import type { Pieza } from "@/lib/contenido";
import { minutosLectura } from "@/lib/contenido";

const SECCION_URL = { guias: "/guias/", historia: "/historia/" } as const;
const SECCION_NOMBRE = { guias: "Guías", historia: "Historia" } as const;

export async function Articulo({ pieza }: { pieza: Pieza }) {
  const { content } = await compileMDX({
    source: pieza.cuerpo,
    options: { mdxOptions: { remarkPlugins: [remarkGfm] } },
  });
  const m = pieza.meta;
  return (
    <main className="contenedor-estrecho articulo">
      <Link prefetch={false} className="volver" href={SECCION_URL[pieza.seccion]}>
        ← {SECCION_NOMBRE[pieza.seccion]}
      </Link>
      <header className="articulo-cabecera">
        <p className="hero-etiqueta">{SECCION_NOMBRE[pieza.seccion]}</p>
        <h1>{m.titulo}</h1>
        <p>{m.resumen}</p>
        <div className="hero-datos">
          <span className="chip">{minutosLectura(pieza.cuerpo)} min de lectura</span>
          {m.fecha && <span className="chip">Publicado: {m.fecha}</span>}
          {m.actualizado && m.actualizado !== m.fecha && (
            <span className="chip">Actualizado: {m.actualizado}</span>
          )}
          {m.spoilers && <span className="chip chip-rosa">Contiene spoilers</span>}
        </div>
      </header>
      {m.spoilers && (
        <p className="aviso-spoiler" role="note">
          Aviso: esta pieza habla de la trama de GTA VI. Sigue leyendo solo si quieres spoilers.
        </p>
      )}
      <article className="prosa">{content}</article>
      {m.fuentes && m.fuentes.length > 0 && (
        <footer className="fuentes">
          <h2>Fuentes</h2>
          <ul>
            {m.fuentes.map((f) => (
              <li key={f.url}>
                <a href={f.url} target="_blank" rel="noopener noreferrer">
                  {f.titulo}
                </a>
              </li>
            ))}
          </ul>
          <p>
            Si un dato no está respaldado por una fuente, la pieza lo indica como «Por confirmar». ¿Ves algo que
            corregir? Escríbenos desde <Link prefetch={false} href="/acerca/">Acerca</Link>.
          </p>
        </footer>
      )}
    </main>
  );
}
