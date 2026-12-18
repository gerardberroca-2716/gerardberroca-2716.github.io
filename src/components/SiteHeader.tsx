"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [
  { href: "/mapa/", texto: "Mapa" },
  { href: "/guias/", texto: "Guías" },
  { href: "/historia/", texto: "Historia" },
  { href: "/acerca/", texto: "Acerca" },
];

export function SiteHeader() {
  const ruta = usePathname() || "/";
  return (
    <header className="header">
      <div className="contenedor header-inner">
        <Link prefetch={false} href="/" className="logo" aria-label="GTAll6, inicio">
          GTA<em>all</em>6 <span>mapa · guías · historia</span>
        </Link>
        <nav className="nav" aria-label="Principal">
          {ENLACES.map((e) => {
            const activo = ruta === e.href || ruta.startsWith(e.href);
            return (
              <Link prefetch={false} key={e.href} href={e.href} aria-current={activo ? "page" : undefined}>
                {e.texto}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
