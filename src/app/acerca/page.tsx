import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Acerca de GTAll6, fuentes y créditos",
  description:
    "Qué es GTAll6, de dónde salen los datos del mapa (Open GTA 6 Map, CC BY 4.0), aviso legal y cómo contribuir.",
};

export default function PaginaAcerca() {
  return (
    <main className="contenedor-estrecho seccion">
      <p className="hero-etiqueta">Acerca</p>
      <h1 className="seccion-titulo">Sobre GTAll6</h1>
      <div className="prosa">
        <p>
          <strong>GTAll6</strong> es una web fan sobre <em>Grand Theft Auto VI</em>: un mapa interactivo de Leónida
          en español, guías e historia. La hizo el equipo de Helix Core.
        </p>
        <h2>Lo que nos propusimos</h2>
        <ul>
          <li>
            <strong>Mapa abierto:</strong> todo el mapa, la búsqueda y los filtros funcionan sin crear cuenta. El
            progreso (encontrados, favoritos y notas) se guarda en tu dispositivo; si algún día hay cuentas, serán
            opcionales y solo para sincronizar.
          </li>
          <li>
            <strong>En español, primero.</strong>
          </li>
          <li>
            <strong>Datos honestos:</strong> cada punto viene de fuentes públicas citadas. Lo que no está
            verificado en partida se marca como dato comunitario.
          </li>
        </ul>
        <h2>Mapa, datos e iconos</h2>
        <p>
          <strong>Teselas del mapa base</strong> (estilo de día, zooms 0–5): de{" "}
          <a href="https://map.gtadb.org" target="_blank" rel="noopener noreferrer">gtadb.org</a> y sus colaboradores
          (copia local, sin enlace directo), publicadas bajo{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
            CC BY 4.0
          </a>
          .
        </p>
        <p>
          <strong>Puntos del mapa</strong> (10.324, en español): del proyecto abierto{" "}
          <a href="https://gta6.fbritoferreira.com/" target="_blank" rel="noopener noreferrer">
            Open GTA 6 Map
          </a>{" "}
          de fbritoferreira (<a href="https://github.com/fbritoferreira/gta6" target="_blank" rel="noopener noreferrer">repositorio</a>),
          bajo licencia{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
            CC BY 4.0
          </a>
          . Lo adaptamos: tradujimos textos al español, redondeamos coordenadas y compactamos los archivos.
        </p>
        <p>
          <strong>Iconos de categoría:</strong>{" "}
          <a href="https://lucide.dev" target="_blank" rel="noopener noreferrer">Lucide</a> (licencia ISC), tomados
          del mismo proyecto abierto y copiados para uso sin conexión.
        </p>
        <p>
          <strong>Imágenes del juego:</strong> ahora mismo no mostramos capturas del juego. Las que ofrece el
          proyecto citado quedan fuera de su CC BY 4.0 y no las enlazamos; cuando haya imágenes propias o fuentes
          con licencia clara, se añadirán con su crédito.
        </p>
        <h2>Guías e historia</h2>
        <p>
          Son de redacción propia. Cada pieza lista sus fuentes al final; cuando un dato no se puede confirmar, se
          escribe «Por confirmar». ¿Encontraste un error? Avísanos.
        </p>
        <h2>Aviso legal</h2>
        <p>
          GTAll6 no está afiliada, asociada, autorizada ni respaldada por Rockstar Games ni Take-Two Interactive.
          Grand Theft Auto, Grand Theft Auto VI, Leónida y sus marcas pertenecen a sus respectivos dueños. Esta es una
          obra de fans sin ánimo de lucro con fines informativos.
        </p>
        <h2>Instalar como app</h2>
        <p>
          GTAll6 es una PWA: en Android o iOS, abre el sitio en el navegador y elige «Añadir a pantalla de inicio».
          Se instala como una app y funciona sin conexión con lo que ya hayas visitado.
        </p>
        <h2>Hoja de ruta</h2>
        <ul>
          <li>Más puntos verificados en partida y nuevas categorías con dato propio.</li>
          <li>Más guías y piezas de historia.</li>
          <li>Cuenta opcional para sincronizar el progreso entre dispositivos (nunca obligatoria).</li>
          <li>Apps nativas para Android e iOS sobre la misma base.</li>
        </ul>
        <p>
          Volver al <Link prefetch={false} href="/mapa/">mapa</Link> o a las <Link prefetch={false} href="/guias/">guías</Link>.
        </p>
      </div>
    </main>
  );
}
