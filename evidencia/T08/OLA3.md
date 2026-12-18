# T16 — OLA 3 · QA del rediseño (teselas reales, iconos, ?cat=, home, fix T15) · morty@windows · 18-dic-2026 01:0x

- **Build:** commit `5cdbaa3` (árbol congelado). Solo LOCAL: `http://127.0.0.1:3100` (no hay URL pública nueva; el push a GitHub Pages está pendiente). No recompilé ni edité código.
- **Scripts:** `evidencia/T08/ola3.mjs` (home, `?cat=`, iconos, mapa/zoom, ficha, compartir, smoke, offline), `ola3-offline2.mjs` (offline A/B + medición de overflow y hero), `ola3-sw.mjs` (scrollWidth por página y geometría del hero). Salidas: `ola3-salida.txt`, `ola3-offline2.txt`, `ola3-resultados.json`, `ola3-offline2.json`. Capturas: `ola3-escritorio-*.png`, `ola3-movil-*.png`, `ola3-offline-*.png` (1 a 8).
- **Datos del build:** 10.324 puntos, 52 categorías con datos, 56 tipos, 57 SVG en `/iconos/tipos/`, 7.840 teselas en `/tiles/leonida/` (45 MB).

## 1. Mapa con teselas reales — PASA (con observación O3: 404 de borde y consola)

| | Escritorio 1280×800 | Móvil 375×812 |
|---|---|---|
| Lienzo | 908×744 | 375×756 |
| Teselas pedidas al abrir | 16 (z0): **12 OK, 4 con 404** (columna x=3: `0,0,3`, `0,1,3`, `0,2,3`, `0,3,3`) | 12 (z0): **12 OK, 0 con 404** |
| Teselas cargadas en el DOM | 12 | 12 |
| Cobertura muestreada del lienzo (rejilla 36 px) | **100 %** | **100 %** |
| Zoom derivado (tamaño de tesela: 315 px / 223 px; `log2(w/256)`) | **0,30** | **−0,20** |
| `getZoom()` efectivo | ≈ 0,3 (fitBounds de la vista de `etiquetas.json`) | ≈ −0,2 |
| Vista | centrada en Leónida; etiquetas visibles: VICE CITY, VICE BEACH, GLORIANA KEY, HAMLET, CAPRI, KEY LENTO, WATSON BAY, PORT GELLHORN | las mismas 8 |
| Teselas = imagen real (no fondo oscuro) | Sí: relieve, costas, calles, pistas, zonas urbanas (verificado en captura) | Sí |

- **Zoom máximo**: escritorio 11 clics (6,8 s), móvil 12 clics (7,2 s) → botón "+" queda `leaflet-disabled`. En ambos: teselas nativas **z5** a **362 px** (= 256·2^0,5 → sobre-zoom 0,5 sobre z5, `getZoom()`=5,5), **0 teselas 404** en el recorrido (escritorio: 131 peticiones, 127 OK y las 4 malas son las de z0 del arranque; móvil: 65/65 OK), cobertura 100 %, sin huecos ni cuadrados vacíos. Se distinguen calles y edificios; al ser sobre-zoom de z5 (×1,41) se ve algo más suave, esperado.
- **Rueda** (escritorio): `mouse.wheel` cambió el tamaño de tesela 362 → 274 px (funciona). En móvil mi prueba de rueda usó una coordenada fuera del viewport (900,400) → no válida; el zoom con botones sí funciona.
- **O3 (observación) · 404 de borde + consola**: el repo de teselas no tiene la columna x=3 de z0 (z0 = 11 jpg de 16). En escritorio, cada carga de `/mapa/` pide esas 4 teselas → **4 errores de consola** ("Failed to load resource: 404") y **4 HTTP 404**; en la sesión de escritorio: **46 errores de consola, 46 HTTP ≥400, todos de teselas** (0 no-tesela). Leaflet no las oculta: deja los `<img>` fallidos y debajo se ve `fondo.webp` (por eso no se percibe hueco). En móvil no se piden (0 errores). Además el SW (rama "resto", caché primero) **cachea esas respuestas 404**.
- Capturas: `ola3-escritorio-04-mapa-inicial.png`, `ola3-escritorio-05-mapa-zoom-max.png`, `ola3-movil-04-mapa-inicial.png`, `ola3-movil-05-mapa-zoom-max.png`.

## 2. Categoría por URL — PASA

| URL | Filas activas | Interruptores `aria-checked=true` | Filas apagadas | Chip "Mostrando" | Clústeres / suma |
|---|---|---|---|---|---|
| `/mapa/?cat=flamingo` | 1 ("Flamencos de cocaína") | 1 | 51 | **125 puntos** | 17 / 120 |
| `/mapa/?cat=reales` | 1 ("Sitios con contraparte real") | 1 | 51 | **1.019 puntos** | 28 / 1.014 |
| `/mapa/?cat=xyz` (inválida) | 5 destacadas | 5 | 47 | 1.265 puntos | 31 / 1.264, sin error |

Mismo resultado en escritorio y móvil (la suma de clústeres es menor que el total porque algunos puntos quedan sueltos fuera de clúster; el chip cuenta los dibujados). Capturas: `ola3-escritorio-02-cat-flamingo.png`, `-02-cat-reales.png`, `-02-cat-xyz.png` (y móvil).

## 3. Iconos — PASA

- **Panel**: 52 filas, **52/52 con icono visible** (span 28×28, máscara SVG), **0 filas con emoji**, **52/52 peticiones `/iconos/tipos/<id>.svg` → 200** (ninguna 404). Verificado en captura: glifos monocromos tintados (casa, huevo, cubiertos, etc.), sin cuadrados vacíos.
- **Ficha**: el chip de tipo de `clothing-001` lleva `span.icono-tipo` de 14×14 con `mask-image: url(/iconos/tipos/shop.svg)` → 200.
- **Home "Explora por categorías"**: **12 tarjetas**, todas con icono y máscara OK, en orden descendente por puntos: Eventos aleatorios 1.028, Sitios con contraparte real 1.019, Cajas de botín 982, Vehículos 849, Cartas 598, Tiendas y servicios 559, Transporte 466, Comida 464, SCOOP 385, Armas 362, Paquetes 344, Cajas fuertes 334. Clic en la 1.ª → `/mapa/?cat=event` con **1 sola categoría activa** ("Eventos aleatorios"), 51 apagadas, chip "Mostrando 1.028 puntos" (igual en móvil).
- Capturas: `ola3-escritorio-03-iconos-panel.png`, `ola3-escritorio-00-home.png`, `ola3-escritorio-01-cat-desde-home.png` (y móvil).

## 4. Home (hero) — PASA (observación O4: en móvil la imagen queda bajo el pliegue)

- Imagen `src=/img/hero-mapa.webp` → **200**, natural **2880×1400** (ratio 2,057), sin deformar (caja 493×241 escritorio; 335×164 móvil, mismo ratio).
- Escritorio: `hero-inner` 1120 px; texto 579 px (52 %), visual 493 px (44 %), visual de 332 a 572 dentro de 160..744 → equilibrado.
- Móvil: la figura empieza en **y=716** con viewport 812 → en la primera pantalla solo se ven ~96 px de los 164 px; hay que hacer scroll para verla completa. `scrollWidth` en móvil: **376 con clientWidth 375** → ver O1.
- Capturas: `ola3-escritorio-00-home.png` / `-00-home-completa.png`, `ola3-movil-00-home.png` / `-00-home-completa.png`.

## 5. Fix de T15 (regresión) — PASA

- Ficha de `clothing-001`: **0 `<figure>`**, **0 `<img>`**, 0 `img.ficha-imagen`, descripción presente (alto de ficha 440 px); **0 peticiones a fbritoferreira** (ninguna en `http`/`failed`). Sigue sin imagen (como pide el fix).
- Compartir con permiso de portapapeles (escritorio y móvil): toast **role=status, visible** con "**Enlace copiado al portapapeles.**"; portapapeles = `http://127.0.0.1:3100/mapa/?p=clothing-001`. Captura `ola3-escritorio-07-compartir-toast.png`.
- Compartir sin permiso (`clipboard.writeText` rechazando): toast visible "**No se pudo copiar. Copia la dirección desde la barra del navegador.**", sin pageerror ni errores de consola. Captura `ola3-escritorio-08-compartir-sin-permiso.png`.
- Smoke normal (escritorio y móvil): buscar "cajero" → 24 resultados → abrir → marcar → recargar ("✓ Encontrado") → "Mi progreso" → exportar `gtall6-progreso.json` (app=gtall6, puntos `["atm-001"]` `{"e":true}`). Consola 0/no-tesela y HTTP ≥400 0/no-tesela.

## 6. Offline con SW v2 — PASA para búsqueda; O2 abierto

- Instalación: `gtall6-v2`, `ready`=true, `controller`=true. Tras 1.ª visita: caché 13 entradas **con `/datos/busqueda.json`**; tras recargar online: 94 (12 teselas, 52 iconos).
- **Caso A (solo se abrió `/mapa/` online; sin buscar)**: offline + recargar `/mapa/` → carga (Leaflet, **52 categorías, 32 clústeres, 12 teselas de caché**). Escribir "cajero" → **24 resultados** ✓. Tocar el primer resultado → **no se abre la ficha** (timeout); consola: `Failed to load resource: net::ERR_FAILED` en `/datos/puntos/shop.json` + warning `abrirPorId falló: TypeError: Failed to fetch`; **sin aviso al usuario** (se queda en la lista). Captura `ola3-offline-A.png`.
- **Caso B (se buscó y se abrió la ficha online antes)**: caché 29 (con `shop.json` y 15 teselas) → offline: recarga OK, **24 resultados**, ficha "**Cajero automático**", 0 `<figure>`; 3 errores de consola = las 3 teselas 404 de borde. Captura `ola3-offline-B.png`.

## 7. Errores de consola y red

| Origen | Escritorio | Móvil |
|---|---|---|
| Errores de consola | **46**, todos `Failed to load resource: 404` de `/tiles/leonida/0/*,3.jpg` | **0** |
| Warnings de consola | 0 | 0 |
| HTTP ≥ 400 | **46**, todos teselas de borde (ninguna otra ruta) | **0** |
| `pageerror` | 0 | 0 |
| `requestfailed` | 0 | 0 |
| Iconos /img /datos /_next | 52/52 200, hero 200, 0 fallos | 52/52 200, hero 200, 0 fallos |
| Offline A | — | 1 error (`shop.json` ERR_FAILED) + 1 warning `abrirPorId falló` |
| Offline B | — | 3 errores 404 (teselas de borde) |

## 8. Defectos

### O1 — MENOR · Scroll horizontal de 1 px en móvil (375) en todas las páginas
- Pasos: abrir `/` (o `/guias/`, `/historia/`, `/acerca/`, `/mapa/`) a 375×812 y mirar `document.documentElement.scrollWidth` → **376** con `clientWidth` 375.
- Culpable: `.nav` del header, `right=376,1` (el enlace "Acerca" `right=376,1`); el logo nuevo mide 80 px. Provoca 1 px de scroll horizontal involuntario en todas las páginas.
- Captura: `ola3-movil-00-home.png` (medido en `ola3-offline2.txt` → `OVERFLOW HOME MOVIL`).

### O2 — MENOR · Offline: abrir un punto de una categoría no visitada online falla en silencio
- Pasos: con red, abrir `/mapa/` (no buscar) y esperar el SW → `setOffline(true)` → recargar `/mapa/` → abrir panel → buscar "cajero" (salen 24 resultados) → tocar el primero. Esperaba: ficha del punto. Vi: no pasa nada (la lista sigue), consola `ERR_FAILED` en `/datos/puntos/shop.json` y warning `abrirPorId falló: TypeError: Failed to fetch`, sin mensaje al usuario.
- Causa: `busqueda.json` sí está en precache, pero los `/datos/puntos/<kind>.json` solo se cachean al activarse/abrirse esa categoría (Caso B: 24 resultados + ficha OK). `abrirPorId` (`MapaInterno.tsx:301-305` en la versión previa; `console.warn("abrirPorId falló")`) no muestra aviso al usuario.
- Captura: `ola3-offline-A.png`.

### O3 — Observación · 4 teselas 404 de borde en z0 (columna x=3) y consola sucia en escritorio
- Pasos: abrir `/mapa/` en 1280×800 → 4 errores de consola/HTTP 404 por carga (`/tiles/leonida/0/0,{0..3},3.jpg`). Cobertura 100 % con las 12 válidas y `fondo.webp` debajo; Leaflet no oculta el error; el SW cachea además esas respuestas 404. No ocurre en móvil.

### O4 — Observación · En móvil la imagen del hero queda bajo el pliegue
- Pasos: abrir `/` a 375×812 → `.hero-visual` en y=716..879 (viewport 812): se ve solo ~96 px de 164 px. La imagen es correcta (200, 2880×1400, sin deformar).

## Veredicto

**PASA CON DEFECTOS MENORES** — 2 defectos menores (O1 scroll horizontal de 1 px en móvil en todas las páginas; O2 offline no abre la ficha de una categoría no visitada online y falla en silencio) y 2 observaciones (O3 404/consola de teselas de borde en escritorio; O4 hero bajo el pliegue en móvil). Teselas reales, zoom hasta 5,5 sin huecos, `?cat=`, iconos SVG, rejilla de la home, fix de T15 (sin capturas externas + toasts) y SW v2 (búsqueda offline con 24 resultados) funcionan en escritorio 1280×800 y móvil 375×812.
