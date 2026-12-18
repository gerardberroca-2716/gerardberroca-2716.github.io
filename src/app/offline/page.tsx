import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sin conexión",
  robots: { index: false, follow: false },
};

export default function PaginaOffline() {
  return (
    <main className="contenedor-estrecho seccion">
      <p className="hero-etiqueta">Sin conexión</p>
      <h1 className="seccion-titulo">Estás sin red</h1>
      <p style={{ color: "var(--texto-2)" }}>
        GTAll6 guarda en tu dispositivo las páginas y los datos que ya visitaste. Lo que no hayas abierto todavía
        necesita conexión. Vuelve a intentar cuando tengas señal.
      </p>
      <div className="hero-acciones">
        <Link className="btn" href="/mapa/">
          Reintentar el mapa
        </Link>
        <Link className="btn btn-sec" href="/">
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}
