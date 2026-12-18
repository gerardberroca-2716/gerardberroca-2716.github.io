import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="contenedor footer-grid">
        <div>
          <p>
            <strong>GTAll6</strong> es una web fan hecha por Helix Core. No está afiliada ni respaldada por
            Rockstar Games ni por Take-Two Interactive. Grand Theft Auto y sus marcas pertenecen a sus dueños.
          </p>
          <p>
            Mapa y datos: <a href="https://gta6.fbritoferreira.com/" rel="noopener noreferrer" target="_blank">Open GTA 6 Map</a>{" "}
            (CC BY 4.0), adaptado y traducido. El resto del contenido es propio.
          </p>
        </div>
        <nav aria-label="Pie de página">
          <p>
            <Link prefetch={false} href="/mapa/">Mapa</Link> · <Link prefetch={false} href="/guias/">Guías</Link> ·{" "}
            <Link prefetch={false} href="/historia/">Historia</Link> · <Link prefetch={false} href="/acerca/">Acerca y créditos</Link>
          </p>
        </nav>
      </div>
    </footer>
  );
}
