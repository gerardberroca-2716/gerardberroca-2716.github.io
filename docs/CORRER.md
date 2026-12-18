# Cómo correr, probar y construir GTAll6

Todo desde `C:\HelixCore\projects\equipo\gta6` (bash de Git en Windows).

## Requisitos
- Node 22+ (probado con Node v22.23.2) y pnpm 12+
- Navegador Chromium de Playwright para los E2E: `pnpm exec playwright install chromium` (ya instalado)

## Comandos
| Qué | Comando |
|---|---|
| Desarrollo (puerto 3100) | `pnpm dev` |
| Build estático → `out/` | `pnpm build` |
| Servir `out/` | `node scripts/servir.mjs 3100` (o `pnpm start` tras build) |
| Regenerar datos del mapa | `node scripts/preparar-datos.mjs` y luego `node scripts/mapa-fondo.mjs` |
| Teselas del mapa (obligatorio para el build, ~45 MB, no versionadas) | `node scripts/bajar-teselas.mjs` → `public/tiles/leonida/{0..5}/…` |
| Iconos de categorías (56 SVG) | `node scripts/descargar-iconos.mjs` → `public/iconos/tipos/` |
| Vista previa del hero | `node tests/tools/hero-mapa.mjs` (servidor local en 3100) |
| Validar datos | `pnpm datos:validar` |
| Tests unitarios (vitest) | `pnpm test` |
| Tests E2E (Playwright, escritorio + móvil 375×812) | `pnpm test:e2e` |
| Lint / tipos | `pnpm lint` · `pnpm typecheck` |
| Iconos PWA | `node scripts/iconos.mjs` |
| Capacitor | ver `docs/NATIVO.md` |

## Datos
`scripts/preparar-datos.mjs` descarga el dataset abierto **Open GTA 6 Map** (CC BY 4.0) a `.cache/gta6/` (no se versiona) y genera:
- `public/datos/indice.json` — grupos, 55 categorías, totales
- `public/datos/puntos/<kind>.json` — puntos por categoría (9305 en total). Tupla: `[id, x, y, nombre, tipo, descripcion, area, confianza, edicion]`
- `public/datos/busqueda.json` — índice plano para el buscador
- `.cache/gta6/base.json` — datos vectoriales del mapa base (tierra, capas, vías, trenes, distritos, rótulos); NO se publica
- `public/geo/fondo.webp` — el mapa base rasterizado (2048×2048, ~173 KB) que dibuja `scripts/mapa-fondo.mjs` a partir de base.json
- `public/geo/etiquetas.json` — rótulos de zona y vista inicial (`vista`)

Coordenadas en "unidades de mapa" 0..1024 con **y invertida** (arriba = 1024) para que `L.CRS.Simple` las dibuje directo como `[lat, lng]`.

## Probar la PWA
El service worker solo se registra en el build (`out/`), no en `pnpm dev`. Sírvelo con `node scripts/servir.mjs 3100` y abre `http://127.0.0.1:3100/mapa/` en Chrome; en DevTools → Application se ve el SW y el manifest.

## Notas
- El build es static export (`output: "export"`): no hay API routes ni SSR; `sitemap.xml`/`robots.txt` se generan en el build.
- El puerto de dev y del servidor estático es 3100 (para no chocar con otros proyectos de la PC).
- Los enlaces de navegación llevan `prefetch={false}`: el export no genera los archivos `.txt` de prefetch de RSC y el servidor estático devuelve 404 (no afecta la navegación).
