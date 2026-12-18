"use client";

import dynamic from "next/dynamic";

const MapaInterno = dynamic(() => import("./MapaInterno"), {
  ssr: false,
  loading: () => (
    <div className="mapa-pagina mapa-cargando">
      <div className="mapa-cargando-bloque">
        <p className="hero-etiqueta">Leonida</p>
        <h1>Mapa de Leonida</h1>
        <p>Preparando el mapa y sus 9.305 puntos…</p>
        <div className="mapa-cargando-barra" aria-hidden="true" />
      </div>
    </div>
  ),
});

export function MapaCliente() {
  return <MapaInterno />;
}
