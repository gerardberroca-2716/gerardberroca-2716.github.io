# Ola 3 — Rediseño (teselas reales, iconos, tipografía)

Fecha: 2026-12-18 (madrugada). Commit base anterior: `7b3cd86`.

## Qué cambió

1. **Mapa base con teselas reales** (antes: render propio `fondo.webp` oscuro, "feo").
   - Fuente: `gtadb.org` → `maps/tiles/6/day/{z}/{z},{y},{x}.jpg`, **CC BY 4.0** (copia local desde el repo, como pide su readme; sin hotlink).
   - Se copian **z0–z5** (≈45 MB en `public/tiles/leonida/`); z6 (117 MB) se omite y se usa `maxNativeZoom: 5` con sobre-zoom hasta 5.5.
   - Se bajan con `node scripts/bajar-teselas.mjs` (sparse-checkout a `.cache/gtadb_tiles`). `public/tiles/` está en `.gitignore` del repo de código, pero **sí va en `out/`** que se publica.
   - **Proyección**: latitud gtadb = `(gy − 16384)/32 ∈ [−1024, 0]`, longitud `x ∈ [0, 1024]`; `L.CRS.Simple`. `scripts/preparar-datos.mjs` pasó de `1024 − y` a `y − 1024` (`alt()`), `vista` en `[x0, y0, x1, y1]` con lat negativa, `scripts/mapa-fondo.mjs` usa `py = (y + 1024) * S`.
   - `esquema.ts`: `y` ahora `min(-1024).max(0)`.
   - `fondo.webp` (nuestro render) queda **debajo** de las teselas como respaldo offline (fondo marino `#2f90b0` igual al agua de las teselas; `.mapa-lienzo` background igual).
   - Zoom máximo del mapa 2.5 → **5.5**; `maxBounds` ajustados a latitudes negativas.
   - `tileLayer`: `minNativeZoom 0`, `maxNativeZoom 5`, `bounds [[-1024,0],[0,1024]]`, `noWrap`, atribución "gtadb.org y colaboradores · CC BY 4.0". Las teselas que faltan en los bordes (p. ej. z0 x=3) dan 404: Leaflet las oculta y se ve el fondo.

2. **Iconos por categoría** (en vez de emoji).
   - `node scripts/descargar-iconos.mjs` copia 56 SVG (Lucide static v1.77.0, ISC, vía Open GTA 6 Map) a `public/iconos/tipos/<kind>.svg`; `reales` → icono `hotel`.
   - Se pintan con CSS mask (`mask-image: url(...)` + `background-color: color de la categoría`) en el panel (chip 28 px, icono 18), chip de la ficha y rejilla de la home (componente `IconoTipo` en `MapaInterno.tsx`; en la home, span con `maskImage` inline).

3. **Tipografía y estilo**.
   - `next/font/google`: **Space Grotesk** (títulos: `--fuente-titulo` / `--fuente-display`) + **Inter** (cuerpo: `--fuente-cuerpo` / `--fuente`), autohospedadas por Next. Fuerza de la familia: h1–h3, logo, cluster, ficha h2, grupo-titulo.
   - Header: logo `GTA<em>all</em>6` (la "all" en rosa) — antes "GTAll6" se leía "GTA II 6".
   - Home: hero en dos columnas con tarjeta de vista previa `public/img/hero-mapa.webp` (captura real del mapa con `?cat=scoop`, 2880 px @2x, ~178 KB; generada con `tests/tools/hero-mapa.mjs`) y nueva sección **"Explora por categorías"** (12 categorías top por total, tarjetas con icono/color/contador, enlace a `/mapa/?cat=<kind>`).
   - `MapaInterno`: soporta `?cat=<kind>` → activa solo esa categoría al abrir.
   - Clusters más pequeños (26–40 px en vez de 30–48), etiquetas con halo oscuro fuerte, mar y lienzo a `#2f90b0`.
   - `sw.js` v2: shell incluye `/datos/busqueda.json` (búsqueda offline) y `/img/hero-mapa.webp`.

4. **Correcciones T15 (Ego: RECHAZADO)** — commit `7b3cd86`:
   - **Se quitaron las capturas in-game hotlink** (`gta6.fbritoferreira.com/screenshots/…`): el LICENSE del upstream excluye expresamente "in-game screenshots" de su CC BY 4.0. `preparar-datos.mjs` deja `screenshot = ""` y la ficha ya no muestra `<img>`.
   - **Toast visible** (`.toast`, `role="status"`) al compartir: "Enlace copiado al portapapeles" o aviso de error; cancelar el `share` nativo no muestra nada.
   - `busqueda.json` precacheada en el SW (fix de "buscar sin conexión fallaba en silencio").
   - `/acerca`: créditos nuevos (teselas gtadb CC BY 4.0, iconos Lucide ISC, puntos Open GTA 6 Map CC BY 4.0) y nota de imágenes.

## Desvíos / decisiones

- z6 omitido por peso (117 MB); máximo detalle actual ≈ nivel z5 (32 px/unidad).
- `public/tiles/` fuera del git de código; va incluido en `out/` publicado.
- Los iconos se usan como máscara CSS (monocromo con el color de la categoría), no como SVG a color.

## Pendiente / ideas siguientes

- Imágenes propias o con licencia clara (capturas de gameplay propias de Duvan; o fotos de gtadb que su LICENSE-DATA sí declara CC BY 4.0 — decidir con Duvan).
- Marcadores con icono/pin encima del mapa (hoy círculos por color en canvas).
- Revisión (Ego/Morty T16) de esta ola.
- Vercel + dominio + Supabase (fase 2) cuando Duvan pase credenciales/token.
