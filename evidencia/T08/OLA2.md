# T15 — OLA 2 · QA real (local + público) · morty@windows · 18-dic-2026 00:25

- **Build:** commit `755969e` (árbol congelado). `out/` servido en `http://127.0.0.1:3100` y publicado en `https://gerardberroca-2716.github.io/`. No recompilé ni edité nada.
- **Scripts:** `evidencia/T08/ola2.mjs` (local escritorio+móvil, público escritorio+móvil, offline), `evidencia/T08/ola2-offline2.mjs` (offline con búsqueda previa online). Salidas: `ola2-salida.txt`, `ola2-resultados.json`, `ola2-offline2.txt`. Capturas: `ola2-*.png`.
- **Datos del build:** total **10.324** puntos, **52** categorías; nueva categoría `reales` ("Sitios con contraparte real", 1.019). Tupla de punto con 10.º campo = URL de captura (host externo `gta6.fbritoferreira.com`).

## 1. Novedades de la ola 2

### a) Imagen en la ficha — PASA
| | Escritorio 1280×800 | Móvil 375×812 |
|---|---|---|
| `clothing-001` ("Stock 305") | `figure.ficha-imagen-caja` visible; `img.ficha-imagen` natural **640×360**, `complete`, `alt="Captura de Stock 305"`; caja 337×**191** px | caja 341×**193** px; natural 640×360 |
| Alto de la caja antes/después de cargar la imagen | 191 → 191 px (no salta) | 193 → 193 px |
| CLS observado (`layout-shift`, sin input) | 0,008 | 0 |
| `atm-001` | **también tiene imagen** (320×180 webp) — la referencia lo daba por "sin screenshot", pero en el dataset congelado sí la tiene (`/screenshots/gta6-atm-001.webp`) | igual |
| Punto SIN captura: `gas-station-003` ("Arrow Gas Station") | `figure` = **0** | `figure` = **0** |

Capturas: `ola2-escritorio-02-imagen-clothing-001.png`, `ola2-escritorio-03-sin-imagen-gas-station-003.png` (y `ola2-movil-02-imagen-clothing-001.png`).

### b) Categoría "Sitios con contraparte real" (1.019) — PASA
- Fila de la categoría: "🏨 Sitios con contraparte real **1.019**" (grupo Lugares).
- Activar con su interruptor (partiendo de 1.265): chip **"Mostrando 2.284 puntos"** en **106 ms** (escritorio) / **110 ms** (móvil), sin chip "Dibujando". 1.265 + 1.019 = 2.284 ✓.
- Botón "Solo": chip **"Mostrando 1.019 puntos"**; 29 clústeres con suma 1.015 (escritorio) / 31 con suma 1.016 (móvil) → 4 y 3 puntos sueltos fuera de clúster (el chip cuenta 1.019 dibujados). Solo esa categoría activa.
- Buscar "hotel" (24 resultados) → primer resultado de reales = índice 1: **"Hotel Dixon"** (`?p=real-L32`). Ficha: chip de tipo "🏨 Sitios con contraparte real", zona "**Hoteles** · Shore Dr, Ocean Beach, Vice Beach", descripción "**Inspirado en un lugar real**: Hotel Victor, 1144 Ocean Dr, Miami Beach, FL 33139." ✓ (el subtipo "Hoteles" aparece en la línea de zona, no en el chip de tipo).
- Los 1.019 puntos de `reales` **no traen captura** (0/1019 con imagen) → su ficha no muestra `<figure>` (coherente con "imagen si tiene").

Capturas: `ola2-escritorio-04-reales-solo.png`, `ola2-escritorio-05-ficha-real.png` (y `ola2-movil-04-reales-solo.png`, `ola2-movil-05-ficha-real.png`).

### c) "Compartir enlace" — PASA en copiado; FALLA el aviso visible (ver O1)
- Escritorio (permiso `clipboard-read/write` concedido): tras pulsar, `navigator.clipboard.readText()` = **`http://127.0.0.1:3100/mapa/?p=real-L32`** (la URL exacta de la ficha). Sin `navigator.share` en headless.
- Móvil con `navigator.share` simulado por script antes del clic: recibe `{"title":"Hotel Dixon · GTAll6","url":"http://127.0.0.1:3100/mapa/?p=real-L32"}`, sin `pageerror`.
- **Aviso**: "Enlace copiado al portapapeles." **no se ve** en ninguno de los dos casos: `textoAvisoEnPagina=false`, `modal=false`, 0 nodos `role=status`. Captura `ola2-escritorio-06-compartir.png`.

### d) Home: botón "Instalar app" — PASA
- 0 botones que contengan "instalar", texto "Instalar app" ausente, sin errores de consola (headless no emite `beforeinstallprompt`). Igual en local y en el sitio público, en ambos tamaños. Captura `ola2-escritorio-01-home.png`.

## 2. Re-verificación D5 (formato) — CERRADO

| Texto | Escritorio | Móvil |
|---|---|---|
| Asa | (solo móvil; en escritorio `display:none`) | **"Puntos (10.324) · 1 encontrado"** ✓ |
| `.progreso-texto` | **"1 de 10.324 encontrados 0%"** ✓ | **"1 de 10.324 encontrados 0%"** ✓ |
| Chip | **"Mostrando 1.824 puntos"** ✓ | **"Mostrando 1.824 puntos"** ✓ |

El total ya lleva punto de miles (`Intl.NumberFormat("es-ES", { useGrouping: "always" })`) y el plural es "1 encontrado". (El total del build es 10.324, no 9.305.) Captura `ola2-escritorio-07-formato-1-encontrado.png` / móvil.

## 3. Regresión (smoke corto) — PASA

| Paso | Escritorio | Móvil |
|---|---|---|
| Home load | 86 ms | 168 ms |
| Clic → /mapa/ listo | 619 ms | 619 ms (asa: "Puntos (10.324) · 0 encontrados") |
| Abrir asa | n/a | OK ("Contraer") |
| Buscar "cajero" | 24 resultados | 24 resultados |
| Ficha | "Cajero automático · 🛍 Tiendas y servicios" | igual |
| Marcar encontrado | "✓ Encontrado" | igual |
| Recargar → sigue marcado | ✓ en 890 ms (`?p=atm-001`) | ✓ en 882 ms |
| Exportar JSON | `gtall6-progreso.json`, app=gtall6, v=1, `["atm-001"] {"e":true}` | igual |

Consola/red en local (escritorio + móvil, todas las secciones): **0** errores/warnings, **0** `pageerror`, **0** HTTP ≥400, **0** `requestfailed`.

## 4. URL pública https://gerardberroca-2716.github.io/ — PASA

| | Escritorio | Móvil |
|---|---|---|
| Home `load` | **512 ms** | **396 ms** |
| Clic → /mapa/ listo | **1.059 ms** | **675 ms** |
| Categorías / clústeres / chip | 52 / 31 / "Mostrando 1.265 puntos" | 52 / 29 / "Mostrando 1.265 puntos" |
| Buscar "hotel" → reales | 24 resultados, idx 1 → "Hotel Dixon", "Inspirado en un lugar real: Hotel Victor, …" | igual |
| `figure` en la ficha real | 0 (reales no trae captura) | 0 |
| Service worker | `ready`=true, **controller=true**, 1 registro | igual |
| Errores | 0 consola, 0 pageerror, 0 HTTP≥400, 0 `requestfailed` | igual |

Capturas: `ola2-publico-escritorio-01-home.png`, `ola2-publico-escritorio-02-ficha-real.png`, `ola2-publico-movil-01-home.png`, `ola2-publico-movil-02-ficha-real.png`.

## 5. Offline (local) — PASA con O2

- SW `ready`=true, `controller`=true; recarga online 364 ms; `setOffline(true)` → recarga de `/mapa/`: título "Mapa interactivo de Leonida · GTAll6", Leaflet presente, **52 categorías**, **29 clústeres** (servido de caché, sin error de navegación).
- **Buscar "cajero" offline sin haber buscado antes online**: no salen resultados (timeout) y queda un `pageerror` **"Failed to fetch"** sin aviso al usuario → ver O2. Captura `ola2-offline-01-recarga.png`, `ola2-offline-02-buscar.png`.
- **Con una búsqueda online previa** (`ola2-offline2.mjs`): caché con 13 entradas (`/datos/busqueda.json`, `/datos/puntos/shop.json`, `/datos/indice.json` presentes) → offline: **24 resultados**, ficha "Cajero automático", imagen `naturalWidth=320` (de la caché HTTP). 0 pageerror.

## 6. Defectos

### O1 — MENOR · El aviso de "Compartir enlace" no se ve nunca
- Pasos: `/mapa/?p=clothing-001` → pulsar **"Compartir enlace"**. Esperaba: la URL copiada **y** un aviso visible ("Enlace copiado al portapapeles."). Vi: la URL sí queda en el portapapeles, pero **ningún aviso** en pantalla (`document.body.innerText` no contiene "Enlace copiado", 0 nodos `role=status`, modal cerrado).
- Causa: `compartir()` hace `setMensaje("Enlace copiado al portapapeles.")` (`src/components/MapaInterno.tsx:597`) pero `mensaje` solo se renderiza dentro del modal "Mi progreso" (`MapaInterno.tsx:955-957`), que aquí está cerrado. Además, si el navegador no da permiso de portapapeles, el `catch` vacío (`:600-602`) tampoco avisa.
- Captura: `ola2-escritorio-06-compartir.png`.

### O2 — MENOR · Búsqueda offline sin aviso si no se buscó antes online
- Pasos: con red, abrir `/mapa/` y esperar el SW → `setOffline(true)` → recargar `/mapa/` (el mapa carga de caché) → escribir "cajero" en el buscador. Esperaba: resultados de la caché o un mensaje "sin conexión". Vi: 0 resultados, sin mensaje, y `pageerror` "Failed to fetch".
- Causa: el precache del SW (`out/sw.js`, `SHELL`) incluye `/datos/indice.json` y `/geo/*` pero no `/datos/busqueda.json`; ese fichero solo entra en caché cuando se busca online (red-primero). Con una búsqueda online previa, offline funciona (24 resultados).
- Capturas: `ola2-offline-01-recarga.png`, `ola2-offline-02-buscar.png`.

### O3 — Observación (no defecto) · capturas hotlink a un host externo
- Las imágenes de la ficha se piden a `https://gta6.fbritoferreira.com/screenshots/…` (200 OK, ~77 KB, `Server: GitHub.com`, cabecera `Access-Control-Allow-Origin: *`), no se sirven desde el sitio ni las precachea el SW (offline solo salen si están en la caché HTTP, `max-age=600`). Si ese host cae, la caja 16:9 queda vacía sin romper el layout. Además, la categoría nueva `reales` no trae ninguna captura (0/1019).

## Veredicto

**PASA CON DEFECTOS MENORES** — 2 defectos menores (O1 aviso de compartir invisible; O2 búsqueda offline sin aviso si no hubo búsqueda online previa) y 1 observación (O3 imágenes hotlink). Todo lo de la ola 2 (imagen en ficha, categoría reales 1.019, compartir, botón Instalar ausente, formato 10.324, regresión, público y offline) funciona en escritorio 1280×800 y móvil 375×812, con 0 errores de consola y 0 HTTP ≥400.
