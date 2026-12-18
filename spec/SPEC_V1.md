# SPEC V1 — GTAll6 (web de GTA 6: mapa interactivo, guías e historia)

> Semilla: Arthur · 2026-12-17 · Revisión y cierre: Skipper (T02).
> Nombre de trabajo: **GTAll6** (Duvan, 17-dic; dominio por verificar). Idioma v1: **español**. Mercado: LatAm + España.

## 1. Qué es
Web fan de *Grand Theft Auto VI* (Leonida / Vice City) con:
1. **Mapa interactivo** de Leonida con puntos por categoría, búsqueda y filtros.
2. **Progreso del usuario** guardado en su dispositivo (encontrado / favorito / nota).
3. **Guías** e **historia** en español, originales y con fuentes.

No es un clon de IGN ni de gta6map.io: no se copian sus datos, textos, imágenes ni arte del juego.

## 2. Reglas duras (no negociables)
- **Nada bloqueado por login.** Sin cuenta: mapa, filtros, búsqueda, marcado, notas, favoritos, export/import y todas las guías funcionan. Mensaje de cuenta = invitación discreta, jamás un muro. (Queja común en competidoras: login para usar el mapa.)
- **Progreso local primero**: localStorage con versión de esquema, export/import JSON; sobrevive recarga. IndexedDB queda fuera de v1 (ver `spec/PENDIENTES.md`). <!-- skipper: decisión única; antes decía "IndexedDB/localStorage" y contradecía §7 y T05 -->
- **Datos honestos**: cada punto lleva `fuente` (URL) y `verificado` (bool). Lo no confirmado en partida va `verificado:false`. Nada se inventa.
- **Legal**: fan site con aviso de no afiliación; sin logos, capturas, mapas renderizados ni arte de Rockstar/Take-Two; texto propio con citas; sin scrapeo masivo de competidores.
- **Rendimiento**: carga inicial liviana en móvil; mapa lazy-loaded; Lighthouse mobile: objetivos Performance ≥ 90, Best Practices ≥ 95, SEO ≥ 95, Accessibility ≥ 95. Protocolo de medición y umbrales duros en §12.5.
- **Accesibilidad**: contraste AA, navegación por teclado, foco visible, labels en controles del mapa, `prefers-reduced-motion`.

## 3. Stack
- Next.js (App Router) + React + TypeScript estricto.
- Tailwind CSS v4.
- **MapLibre GL JS** (mapa vectorial/GeoJSON propio; sin API key).
- `zustand` con persistencia en localStorage (progreso), `zod` (validación de datos), MDX para contenido (`@next/mdx` o contentlayer-lite propio: v1 con @next/mdx).
- Tests: `vitest` (unidad) + `@playwright/test` (E2E, Chromium).
- PWA: manifest + service worker propio (sin dependencias pesadas).
- **DECISIÓN ÚNICA (Skipper, T02): sitio 100 % estático con `output: "export"` de Next. No hay SSR ni ISR en v1.** Todo el HTML/JS/datos se genera a cada `pnpm build` y se sirve tal cual (Cloudflare Pages/Vercel estático). Consecuencias aceptadas: el contenido se actualiza reconstruyendo y redeployando (no hay revalidación en caliente); `/guias/[slug]` y `/historia/[slug]` declaran `generateStaticParams` con todos los slugs; no hay API routes ni handlers de servidor; el contador de puntos de la home se calcula a build; `sitemap.xml` y `robots.txt` se generan estáticos. Esto es lo que exige Capacitor (`webDir: out/`, T07) y simplifica deploy y offline. Coherente con §10 y §12.6. <!-- skipper -->
- Nativo: **Capacitor** sobre `next build` con `output: "export"` (build estático para `out/`).
- Sin backend en v1 (cuenta/sync = fase 2 con Supabase).

## 4. Mapa base (decisión de T01)
Preferencia 1: dataset/teselas comunitarias con licencia abierta (atribución obligatoria) → revisar hallazgos de Randall.
Preferencia 2 (fallback sin dependencias externas): mapa base vectorial propio de Leonida en GeoJSON (silueta + agua + rótulos de zonas), servido desde `public/geo/`. El mapa debe verse bien con y sin red de teselas de terceros. **Nunca** hotlinkear teselas de IGN/gta6map.io.

## 5. Rutas
- `/` — Home: hero, accesos a Mapa, Guías, Historia, estado del proyecto (contador de puntos).
- `/mapa` — Mapa a pantalla completa (ver §6).
- `/guias` — Índice y `/guias/[slug]` — guía MDX con fuentes (con `generateStaticParams`; ver §3).
- `/historia` — Resumen de historia/trama con aviso de spoilers; secciones; fuentes.
- `/acerca` — aviso legal, fuentes, cómo contribuir, hoja de ruta.
- `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `sw.js`.

## 6. Mapa (`/mapa`)
- Panel lateral (colapsable en móvil, fija en escritorio):
  - Buscador (nombre/categoría/zona).
  - Lista de categorías agrupadas con contador; toggle visible/oculto; botón "solo".
  - Filtro "solo no encontrados".
  - Barra de progreso: `X de N encontrados` + `%`.
  - Botón "Mi progreso" (exportar/importar/resetear).
- Lienzo MapLibre: marcadores por categoría (color + icono/letra), clustering, popup al tocar con: nombre, categoría, zona, descripción, fuente (enlace), y acciones: **Encontrado**, **Favorito**, **Nota**.
- Marcadores encontrados se muestran atenuados/check; favoritos destacados.
- Selección desde la lista centra el mapa en el punto.
- La URL refleja el punto seleccionado (`?p=<id>`) para compartir sin romper el estado.
- Arranque sin red de datos de usuario y sin sesión: todo funciona.
- Rendimiento: 1.000+ puntos → clustering; filtros sin re-render del mapa completo.

## 7. Progreso del usuario ({#progreso})
`estado = { version: 1, puntos: { [puntoId]: { encontrado: bool, favorito: bool, nota: string, actualizado: ISO } }, actualizado: ISO }`
- Persistencia: localStorage, única fuente de verdad del progreso en v1; export/import JSON con validación zod. El store se hidrata después del montaje del cliente (el HTML inicial no muestra progreso; así no hay parpadeo falso ni mismatch). <!-- skipper -->
- API: `marcarEncontrado`, `toggleFavorito`, `setNota`, `importar`, `exportar`, `resetear`.
- Nunca se envía a un servidor en v1.
- Migración de esquema preparada (`version`).

## 8. Datos
`data/categorias.json`: `[{ id, nombre, grupo, color, icono, descripcion }]`
`data/puntos.json`: `[{ id, categoria, nombre, zona, coords:[lon,lat], descripcion, fuente, verificado, actualizado }]` — `coords` es el ÚNICO formato de coordenadas admitido: par WGS84 `[longitud, latitud]` (orden GeoJSON/MapLibre); no se aceptan `{x,y}` ni grados en otro orden. <!-- skipper: {x,y} era ambiguo y no verificable -->
- `scripts/validar-datos.ts` valida con zod (ids únicos, categoría existente, coordenadas en rango del mapa base elegido, fuente URL https).
- Semilla v1: mínimo **30 puntos** reales de fuentes públicas citadas, mínimo 6 categorías, 3 zonas (Vice City, Leonida rural/Keys…). Crecimiento por PR/archivo. (Recorte Skipper T02: T01 entrega 10–20 ejemplos citables; exigir 60 en sprint 1 no era verificable. Meta de 60 puntos pasa a `spec/PENDIENTES.md`.) <!-- skipper -->
- Contenido MDX en `content/guias/*.mdx` y `content/historia/*.mdx` con frontmatter `titulo, resumen, fuentes[], actualizado`.

## 9. Guías e historia (v1)
- Guías iniciales (borrador con fuentes): "Primeros pasos en Leonida", "Cómo ganar dinero en GTA 6", "Coleccionables y 100 %: por dónde empezar". Historia: "Leonida y Vice City", "Jason, Lucía y la trama (con spoilers)".
- El texto no puede afirmar hechos sin fuente; cada sección lleva `fuentes`. Donde falte confirmación se escribe "Por confirmar".

## 10. PWA y nativas
- `manifest.webmanifest` (nombre, iconos 192/512 maskable, display standalone, theme).
- Service worker: cachea shell y assets estáticos; mapa/datos de datos cacheados con red-primero; página offline.
- Instalable en Android/iOS desde el navegador (criterio PWA).
- Capacitor: `capacitor.config.ts` (appId `com.helixcore.gtall6`, appName `GTAll6`, webDir `out`), scripts `pnpm cap:add:android`, `pnpm cap:sync`, `pnpm cap:open:android`; documento `docs/NATIVO.md` con pasos (Android en esta PC requiere JDK+Android Studio; iOS en Mac + Xcode). El build nativo no se exige en sprint 1; sí que `next build` exporte estático y `cap sync` copie sin error.

## 11. Estructura del repo (`C:\HelixCore\projects\equipo\gta6\`)
```
src/app/            rutas Next
src/components/     UI y mapa
src/lib/            datos, progreso, búsqueda, utilidades
data/               categorias.json, puntos.json
content/            guias/*.mdx, historia/*.mdx
public/             iconos, geo/, manifest, sw.js
scripts/            validar-datos.ts
tests/              unit (vitest) + e2e (playwright)
docs/               NATIVO.md, etc.
spec/ tickets/ fichas/ verificacion/ evidencia/  (proceso del equipo)
```

## 12. Criterios de aceptación globales (v1)
1. `pnpm lint && pnpm typecheck && pnpm test && pnpm build` pasan en limpio.
2. E2E: home → mapa (sin login) → filtrar categoría → buscar → abrir punto → marcar encontrado → recargar → sigue marcado → exportar JSON. En 375×812 y 1280×800.
3. Ninguna pantalla pide iniciar sesión ni la menciona como requisito.
4. Datos validados; 0 puntos sin fuente.
5. Lighthouse real sobre el build estático: se sirve `out/` con `npx serve out` y se corre Lighthouse (CLI o Chrome incognito) en emulación mobile; se reportan los valores reales con captura/salida en el informe de T10. Umbrales duros: Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95, Performance ≥ 85. Performance ≥ 90 queda como objetivo (si queda entre 85 y 90 se abre ticket de corrección antes de cerrar T10, no se congela el resto). <!-- skipper: antes no había protocolo de medición; sin él el criterio no era verificable -->
6. `out/` generado y servible estático (`npx serve out`).
7. README con cómo correr, probar y construir.
