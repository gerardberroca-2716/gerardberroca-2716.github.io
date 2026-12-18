# GTAll6 — mapa interactivo, guías e historia de GTA 6 en español

Web fan de *Grand Theft Auto VI* (Leónida / Vice City): mapa interactivo con más de **9.000 puntos** (coleccionables, actividades, crímenes, lugares y más), **progreso guardado en el dispositivo sin crear cuenta**, guías e historia en español con fuentes, **PWA instalable** y base lista para **apps nativas (Capacitor)**.

## Por qué (lo que nos diferencia)
- **El mapa nunca se bloquea:** sin login se usa todo (búsqueda, filtros, marcar encontrados, favoritos, notas, exportar/importar). No hay muros de registro.
- **Primero en español.**
- **Datos honestos:** todo sale de fuentes abiertas citadas (Open GTA 6 Map, CC BY 4.0) y cada pieza de contenido lista sus fuentes.
- **Ligero:** Leaflet + canvas + clústeres, mapa base rasterizado propio (2048 px, 173 KB) y datos por categoría bajo demanda. Sin WebGL ni dependencias pagas.

## Arranque rápido
```bash
pnpm install
pnpm build
node scripts/servir.mjs 3100   # http://127.0.0.1:3100
```
Más detalle en [`docs/CORRER.md`](docs/CORRER.md) · Apps nativas en [`docs/NATIVO.md`](docs/NATIVO.md) · Decisiones y desvíos en [`docs/DECISIONES_IMPLEMENTACION.md`](docs/DECISIONES_IMPLEMENTACION.md).

## Qué hay dentro
| Ruta | Qué es |
|---|---|
| `/` | Home con accesos al mapa, guías e historia |
| `/mapa/` | Mapa interactivo: búsqueda, 51 categorías con contador, clusters, filtro "solo no encontrados", ficha de punto, progreso local y export/import |
| `/guias/` y `/guias/[slug]/` | 3 guías (primeros pasos, ganar dinero, 100 %) |
| `/historia/` y `/historia/[slug]/` | 2 piezas (Leónida y Vice City; Jason, Lucía y la trama con aviso de spoilers) |
| `/acerca/` | Créditos, licencias, aviso legal y hoja de ruta |

## Verificación (al cierre del sprint 1)
- `pnpm lint` → 0 errores · `pnpm typecheck` → OK · `pnpm test` → 15/15 · `pnpm test:e2e` → 10/10 (escritorio 1280×800 y móvil 375×812)
- `pnpm build` → export estático en `out/` (14 páginas + sitemap + robots)
- Estado, tablero y revisiones: `spec/TABLERO.md`, `verificacion/`, `evidencia/`, `INFORME_FINAL.md`

## Estructura
```
src/app/        rutas Next (layout, home, mapa, guías, historia, acerca, sitemap, robots)
src/components/ MapaInterno (Leaflet+clusters+panel), cabecera/pie, artículo MDX, SW
src/lib/        progreso (zustand+localStorage), buscar, datos, contenido, esquema, tipos
content/        MDX de guías e historia
public/         datos/, geo/, iconos/, manifest.webmanifest, sw.js
scripts/        preparar-datos, validar-datos, iconos, servir
tests/          unit (vitest) y e2e (Playwright)
docs/           CORRER.md, NATIVO.md, DECISIONES_IMPLEMENTACION.md
spec/ tickets/ fichas/ verificacion/ evidencia/  (proceso del equipo)
```

## Datos y licencias
- Mapa base y puntos: **[Open GTA 6 Map](https://gta6.fbritoferreira.com/)** (fbritoferreira, [repo](https://github.com/fbritoferreira/gta6)), licencia **CC BY 4.0**. Adaptado: textos al español, redondeo de coordenadas, compactado, y-mapa invertida.
- Código: propio de Helix Core. Iconos PWA: propios (SVG generado).
- GTAll6 no está afiliada a Rockstar Games ni Take-Two Interactive. Grand Theft Auto y sus marcas son de sus dueños.
