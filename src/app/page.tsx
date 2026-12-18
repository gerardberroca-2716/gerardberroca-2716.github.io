import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import type { Indice } from "@/lib/tipos";
import { leerPiezas, minutosLectura } from "@/lib/contenido";
import { BotonInstalar } from "@/components/BotonInstalar";

function leerIndice(): Indice | null {
  try {
    const crudo = fs.readFileSync(path.join(process.cwd(), "public", "datos", "indice.json"), "utf-8");
    return JSON.parse(crudo) as Indice;
  } catch {
    return null;
  }
}

export default function Home() {
  const indice = leerIndice();
  const total = indice?.total ?? 0;
  const conDatos = indice?.tipos.filter((t) => t.total > 0).length ?? 0;
  const guias = leerPiezas("guias");
  const historia = leerPiezas("historia");
  const destacadas = guias.filter((g) => g.meta.destacada).slice(0, 2);
  const guiasHome = (destacadas.length ? destacadas : guias).slice(0, 3);
  const categorias = [...(indice?.tipos ?? [])]
    .filter((t) => t.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 12);

  return (
    <main>
      <section className="hero">
        <div className="contenedor hero-inner">
          <div className="hero-texto">
          <span className="hero-etiqueta">Leonida te espera · GTA VI en PS5 y Xbox</span>
          <h1>El mapa de GTA 6 en español, abierto y sin registro.</h1>
          <p className="hero-sub">
            Más de {total.toLocaleString("es")} puntos de Leonida y Vice City, guías propias e historia.
            Abre el mapa, filtra, marca lo que encuentras y guarda tu progreso en tu dispositivo.
            Sin cuenta, sin muros.
          </p>
          <div className="hero-acciones">
            <Link prefetch={false} className="btn" href="/mapa/">
              Abrir el mapa interactivo
            </Link>
            <Link prefetch={false} className="btn btn-sec" href="/guias/">
              Ver las guías
            </Link>
            <BotonInstalar />
          </div>
          <div className="hero-datos">
            <span className="chip chip-rosa">
              <b>{total.toLocaleString("es")}</b> puntos
            </span>
            <span className="chip">
              <b>{conDatos}</b> categorías con datos
            </span>
            <span className="chip">Progreso local, sin login</span>
            <span className="chip">Instalable como app (PWA)</span>
          </div>
          </div>
          <figure className="hero-visual">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/hero-mapa.webp"
              alt="Vista del mapa interactivo de Leónida con sus categorías activas"
              width={1440}
              height={700}
            />
            <figcaption>Mapa interactivo · {total.toLocaleString("es")} puntos</figcaption>
          </figure>
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-como">
        <div className="contenedor">
          <div className="pieza-fila" style={{ marginBottom: "1.2rem" }}>
            <h2 className="seccion-titulo" id="titulo-categorias" style={{ margin: 0 }}>
              Explora por categorías
            </h2>
            <Link prefetch={false} href="/mapa/" className="chip chip-rosa">
              Abrir el mapa →
            </Link>
          </div>
          <div className="cat-rejilla">
            {categorias.map((t) => (
              <Link prefetch={false} key={t.id} href={`/mapa/?cat=${encodeURIComponent(t.id)}`} className="cat-tarjeta">
                <span className="cat-icono" style={{ "--c": t.color } as React.CSSProperties} aria-hidden="true">
                  <span
                    className="icono-tipo"
                    style={{
                      width: 20,
                      height: 20,
                      backgroundColor: t.color,
                      WebkitMaskImage: `url(/iconos/tipos/${t.id}.svg)`,
                      maskImage: `url(/iconos/tipos/${t.id}.svg)`,
                    }}
                  />
                </span>
                <span className="cat-texto">
                  <span className="cat-nombre">{t.nombre}</span>
                  <span className="cat-cuenta">{t.total.toLocaleString("es")} puntos</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-como">
        <div className="contenedor">
          <h2 className="seccion-titulo" id="titulo-como">
            Una web para jugar, no para registrarte
          </h2>
          <p className="seccion-intro">
            Las otras webs de mapas te piden cuenta para guardar lo encontrado. Aquí no: el mapa es tuyo
            desde el primer segundo y tu progreso vive en tu navegador.
          </p>
          <div className="rejilla-3">
            <article className="tarjeta">
              <div className="tarjeta-icono" aria-hidden="true">
                🗺️
              </div>
              <h3>Mapa de Leonida</h3>
              <p>
                {total.toLocaleString("es")} puntos reales de la comunidad: coleccionables, actividades, crímenes,
                lugares y más. Filtra por categoría, busca por nombre o zona y acércate a cada punto.
              </p>
            </article>
            <article className="tarjeta">
              <div className="tarjeta-icono" aria-hidden="true">
                💾
              </div>
              <h3>Tu progreso, sin cuenta</h3>
              <p>
                Marca puntos como encontrados, guarda favoritos y escribe notas. Todo se guarda en tu
                dispositivo y puedes exportarlo o pasarlo a otro navegador con un archivo.
              </p>
            </article>
            <article className="tarjeta">
              <div className="tarjeta-icono" aria-hidden="true">
                📚
              </div>
              <h3>Guías e historia propias</h3>
              <p>
                Explicaciones claras en español, con fuentes a la vista y sin copiar a nadie. Lo que aún no
                está confirmado se dice: nada de inventar.
              </p>
            </article>
          </div>
        </div>
      </section>

      {guiasHome.length > 0 && (
        <section className="seccion" aria-labelledby="titulo-guias">
          <div className="contenedor">
            <div className="pieza-fila" style={{ marginBottom: "1.2rem" }}>
              <h2 className="seccion-titulo" id="titulo-guias" style={{ margin: 0 }}>
                Guías para arrancar
              </h2>
              <Link prefetch={false} href="/guias/" className="chip chip-rosa">
                Todas las guías →
              </Link>
            </div>
            <div className="lista-piezas">
              {guiasHome.map((g) => (
                <article key={g.slug} className="tarjeta">
                  <div className="pieza-fila">
                    <h3>
                      <Link prefetch={false} href={`/guias/${g.slug}/`}>{g.meta.titulo}</Link>
                    </h3>
                    <span className="pieza-meta">
                      {minutosLectura(g.cuerpo)} min de lectura
                    </span>
                  </div>
                  <p style={{ marginTop: "0.35rem" }}>{g.meta.resumen}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {historia.length > 0 && (
        <section className="seccion" aria-labelledby="titulo-historia">
          <div className="contenedor">
            <h2 className="seccion-titulo" id="titulo-historia">
              Historia y mundo
            </h2>
            <p className="seccion-intro">
              Leónida, Vice City, Jason y Lucía: lo confirmado, bien contado y con aviso cuando hay spoilers.
            </p>
            <div className="rejilla-2">
              {historia.slice(0, 2).map((h) => (
                <article key={h.slug} className="tarjeta">
                  <div className="pieza-fila">
                    <h3>
                      <Link prefetch={false} href={`/historia/${h.slug}/`}>{h.meta.titulo}</Link>
                    </h3>
                    {h.meta.spoilers && <span className="chip">Con spoilers</span>}
                  </div>
                  <p style={{ marginTop: "0.35rem" }}>{h.meta.resumen}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
