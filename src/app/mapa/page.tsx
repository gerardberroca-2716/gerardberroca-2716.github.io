import type { Metadata } from "next";
import { MapaCliente } from "@/components/MapaCliente";

export const metadata: Metadata = {
  title: "Mapa interactivo de Leonida",
  description:
    "Mapa de GTA 6 en español: más de 9.000 puntos de Leonida y Vice City con búsqueda, filtros y tu progreso guardado sin crear cuenta.",
};

export default function PaginaMapa() {
  return <MapaCliente />;
}
