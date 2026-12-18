import Link from "next/link";

export default function NoEncontrado() {
  return (
    <main className="contenedor-estrecho" style={{ padding: "4rem 0" }}>
      <p className="hero-etiqueta">Error 404</p>
      <h1 style={{ fontSize: "2.4rem" }}>Esta página no está en Leonida</h1>
      <p style={{ color: "var(--texto-2)" }}>
        El enlace que abriste no existe o cambió de dirección. Prueba desde el mapa o vuelve al inicio.
      </p>
      <div className="hero-acciones">
        <Link prefetch={false} className="btn" href="/mapa/">
          Ir al mapa
        </Link>
        <Link prefetch={false} className="btn btn-sec" href="/">
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
