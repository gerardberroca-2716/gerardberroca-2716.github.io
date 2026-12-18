# Decisiones de implementación y desvíos respecto a la spec

> Autor: Arthur · 17-dic-2026 (noche). Documenta lo que se construyó distinto de `spec/SPEC_V1.md` y por qué. La spec la custodia Skipper; esto es la lectura de quien construyó/integró.

## 1. Mapa: Leaflet + canvas + leaflet.markercluster (no MapLibre GL)
- **Spec (§3/§6):** MapLibre GL JS con clustering.
- **Realizado:** Leaflet 1.9 (CRS.Simple) + `L.canvas` + `leaflet.markercluster` 2.0 (ESM, `new MarkerClusterGroup`). El mapa base es **una sola imagen** `public/geo/fondo.webp` (2048×2048, 173 KB) generada por `scripts/mapa-fondo.mjs` a partir de los datos abiertos de Open GTA 6 Map, más 10 rótulos DOM.
- **Por qué:** (a) los datos abiertos están en "unidades de mapa" 0..1024 (no WGS84): Leaflet CRS.Simple los usa directo; MapLibre exigía reproyectar/replicar el truco de teselas del proyecto original; (b) Leaflet no necesita WebGL (móviles viejos, navegadores limitados, CI headless); (c) rendimiento: el primer intento con 3.377 capas vectoriales en canvas y base.json de 1.9 MB dio Lighthouse Performance 50; con imagen única + gzip subió a **92**; (d) el marcado con 1.265 puntos activos por defecto y 9.305 con "Activar todas" queda fluido gracias a clusters.
- **Consecuencia:** al hacer zoom máximo el fondo se ve algo escalado (imagen 2×; zoom máx. 2.5). Aceptable en v1; si se quiere nitidez total, generar `fondo.webp` a 4096 px (script ya parametrizado) o pasar a teselas.

## 2. Estilos: CSS propio (no Tailwind v4)
- **Spec (§3):** Tailwind CSS v4.
- **Realizado:** `src/app/globals.css` (un archivo, variables CSS, ~700 líneas) con sistema propio (paleta Vice City noche, componentes `.btn`, `.chip`, `.tarjeta`, panel del mapa, ficha, modal, responsive, `prefers-reduced-motion`).
- **Por qué:** menos dependencias y cero riesgo de incompatibilidad con Next 16.5/Turbopack; control total del diseño; el CSS pesa ~22 KB (comprimido ~5 KB).

## 3. Datos: 9.305 puntos reales (no "mínimo 30")
- **Spec (§8):** semilla de 30–60 puntos con `fuente` y `verificado`.
- **Realizado:** dataset completo de **Open GTA 6 Map (fbritoferreira, CC BY 4.0)**: 9.305 puntos, 55 categorías (51 con datos), 5 grupos, 10 distritos, rótulos, vías, trenes; textos traducidos al español con el propio archivo `l10n-es` del proyecto. Crédito visible en panel, pie de página, atribución de Leaflet, "Acerca" y README (exigencia CC BY 4.0).
- **Formato:** `public/datos/indice.json` + `public/datos/puntos/<kind>.json` (tupla `[id,x,y,nombre,tipo,descripcion,area,confianza(0|1),edicion]`) + `public/datos/busqueda.json`. `scripts/preparar-datos.mjs` los regenera desde el origen (cache en `.cache/gta6/`, no versionado).
- **"Fuente"/"verificado":** aquí todos los puntos son **comunitarios** (`confianza=0` → "dato comunitario"); ninguno está verificado en partida. La ficha de cada punto enlaza al proyecto de origen. Randall T01 documentó además 17 puntos-semilla con URL para la futura carga de dato propio (con verificación por imágenes de gameplay, como pidió Duvan).
- **Coordenadas:** unidades de mapa 0..1024 con y invertida (arriba = 1024) → `[lat=y, lng=x]` en Leaflet.

## 4. Progreso: localStorage (según Skipper), sin IndexedDB ni cuenta
- zustand `persist` (clave `gtall6-progreso`), export/import JSON validado con zod (`app:"gtall6"`, `version:1`), nota con tope 2000, limpieza de entradas vacías.
- Sin login ni "Mi cuenta" en ningún flujo (criterio §2). Cuenta/sync = PENDIENTES P1.

## 5. Contenido: MDX con next-mdx-remote/rsc + gray-matter
- **Spec (§3):** `@next/mdx` o "contentlayer-lite".
- **Realizado:** `content/guias/*.mdx` y `content/historia/*.mdx` leídos en build con gray-matter; render con `compileMDX` de `next-mdx-remote/rsc` + `remark-gfm` en un server component (`Articulo.tsx`). Fuentes desde el `frontmatter`.
- **Ajuste a contenido de Bob (T06):** se quitó la sección "## Fuentes" del cuerpo (duplicaba el frontmatter y usaba autolinks `<https://…>` que MDX rechaza) y se eliminaron esos autolinks. El resto del texto es de Bob sin cambios.

## 6. Otros
- **Lint:** `eslint-config-next` 16 ya exporta flat config en `core-web-vitals` y `typescript`; se usa directo (FlatCompat rompía en ESLint 9). 0 errores, 5 warnings (`react-hooks/exhaustive-deps` en el cleanup del mapa: intencionales).
- **RSC prefetch:** los `<Link>` llevan `prefetch={false}`: el export estático no genera los `.txt` de prefetch que Next pide y el servidor estático devolvía 404 (ruido de consola, no rompía nada).
- **Service worker:** `public/sw.js` propio (sin plugin): 4 estrategias (navegación red-primero con respaldo cache; `/_next/static` cache-primero; `/datos/` y `/geo/` red-primero; resto cache-primero). Solo se registra en build (no en dev).
- **Iconos PWA:** generados por `scripts/iconos.mjs` (Playwright renderiza un SVG): 192, 512, maskable 512 y apple-touch 180.
- **Capacitor:** `capacitor.config.ts` (appId com.helixcore.gtall6, webDir out); `pnpm cap:add:android` ejecutado → `android/` creado y sincronizado con `out/`. **El CLI 9 exige Node ≥24**: en la bash de Hermes el node por defecto es 22 y falla; usar el Node 24 de gerar (WinGet) por delante en el PATH. `ios/` no se puede crear en Windows.
- **Servidor local:** `scripts/servir.mjs` (puerto 3100, gzip para texto/json/js/css/html y cache-control para /_next/static, /datos, /geo, /iconos). Lighthouse se midió contra este servidor sirviendo `out/`.
- **Puerto 3100** (no 3000) para evitar choques con otros proyectos de la PC.
- **Dominio:** provisional `https://gtall6.com` en metadata/sitemap; el nombre "GTAll6" es el que dictó Duvan el 17-dic. No se verificó disponibilidad del dominio.

## 7. Correcciones de la revisión de Ego (T09) y del QA de Morty (T08)
- **Service worker (`public/sw.js`)** — `/_next/` (payloads del router RSC, fuera de `/_next/static`) pasa a **red primero**; antes era cache-primero y podía servir payloads viejos tras un redeploy. Añadida página `/offline/` como respaldo de navegación.
- **Modal "Mi progreso"** — foco inicial en el primer control, `Escape` cierra, trampa de `Tab` dentro del modal y devolución del foco al botón que lo abrió.
- **Buscador** — flechas ↑/↓ recorren resultados, `Enter` abre, `Escape` limpia, `aria-expanded`/`role=combobox`/`listbox`/`option`.
- **`?p=` inexistente** — aviso visible ("No encontramos el punto «…»") y se quita el parámetro de la URL.
- **Migración de progreso** — `migrate` en el store (no-op hoy, listo para version 2).
- **Vista inicial** — sale del dataset (`vista` en `public/geo/etiquetas.json`), ya no está hardcodeada.
- **"Activar todas"** — antes tardaba ~2 min (51 activaciones en paralelo, cada una recorriendo todos los marcadores y re-clusterizando). Ahora: una sola carga (`Promise.all`), una sola sincronización (recorre solo categorías activas y mantiene un `Set` de visibles) y clusters con `chunkedLoading` (60 ms/20 ms) + chip de avance "Dibujando X/Y…". Medido en 375×812 y 1280×800: completa en ~0,2 s; el chip pasa a "Mostrando 9.305 puntos".
- **Error JS al salir del mapa** (`undefined.save` / `undefined.clearRect`) — el renderer canvas tenía un rAF de redibujo pendiente cuando se desmontaba el mapa: se detiene la cola del cluster (`clearLayers()`) y el `map.remove()` se difiere un frame. 0 errores en 8 navegaciones seguidas /mapa/?p= → /guias/.
- **Panel colapsado móvil** — ya no corta el buscador: colapsado muestra solo el asa (56 px) y `.panel-tope` se oculta.
- **Plural y formato** — "1 encontrado", `Intl.NumberFormat("es-ES")` en contadores y progreso.
- **Iconos** — `metadata.icons` declara 192, 512 y apple-touch 180.
- **Limpieza** — fuera `maplibre-gl` e `idb` de dependencias; fuera refs muertas (`renderFondoRef`, `renderViasRef`, `capasRef`); lint 0 errores / 4 warnings (los 4, intencionales: cleanup de refs en el efecto del mapa).
- **Firmas pendientes de Duvan** — desvíos F1–F6 anotados en `spec/PENDIENTES.md`.
