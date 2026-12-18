import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RegistroSW } from "@/components/RegistroSW";

const SITIO = "https://gtall6.com"; // dominio provisional; cambiar cuando Duvan lo confirme

const fuenteCuerpo = Inter({ subsets: ["latin"], variable: "--fuente-cuerpo", display: "swap" });
const fuenteTitulo = Space_Grotesk({ subsets: ["latin"], variable: "--fuente-titulo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITIO),
  title: {
    default: "GTAll6 — Mapa interactivo, guías e historia de GTA 6 en español",
    template: "%s · GTAll6",
  },
  description:
    "Mapa interactivo de Leonida (GTA 6) en español: más de 9.000 puntos, búsqueda, filtros y tu progreso guardado en el dispositivo sin crear cuenta. Guías e historia con fuentes.",
  applicationName: "GTAll6",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/iconos/icono-192.png", sizes: "192x192", type: "image/png" },
      { url: "/iconos/icono-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "GTAll6",
    title: "GTAll6 — El mapa de GTA 6 en español, sin registro",
    description:
      "Mapa interactivo de Leonida con más de 9.000 puntos, guías e historia. Tu progreso se guarda en tu dispositivo, sin cuenta obligatoria.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0616",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${fuenteCuerpo.variable} ${fuenteTitulo.variable}`}>
      <body>
        <a className="solo-lectores" href="#contenido">
          Saltar al contenido
        </a>
        <SiteHeader />
        <div id="contenido">{children}</div>
        <SiteFooter />
        <RegistroSW />
      </body>
    </html>
  );
}
