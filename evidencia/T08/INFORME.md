# T08 — Informe de QA real (GTAll6) · Morty · 17-dic-2026

- **Probado por:** morty@windows con Playwright Chromium (headless) desde `evidencia/T08/qa-t08.mjs` (generado con `@playwright/test` del repo).
- **App:** `out/` servido en `http://127.0.0.1:3100` con `node scripts/servir.mjs 3100` (ya estaba arriba; no lo arranqué ni recompilé).
- **Build probado:** sha256(12) `ba74a5996bb4` — `out/mapa/index.html` 23:35:30, chunks 23:35:21. **Ver aviso de build cambiante al final** (el `out/` se recompiló 3 veces durante los 15 minutos de la prueba; ver `build-cambiante.md`).
- **Tamaños:** escritorio 1280×800 · móvil 375×812 (`isMobile`, `hasTouch`, `deviceScaleFactor: 2`).
- **Evidencia:** 68 PNG en `evidencia/T08/` (`escritorio-NN-paso.png`, `movil-NN-paso.png`, `*-offline-NN-*.png`), `qa-salida.txt` (log crudo), `resultados.json` (datos por paso), `gtall6-progreso-escritorio.json` y `gtall6-progreso-movil.json` (archivos exportados).
- **No hecho:** los E2E del repo (`tests/e2e/*.spec.ts`) no los corrí (NO PUDE: se agotó el presupuesto de tiempo del turno). Sí leí `mapa.spec.ts` y `contenido.spec.ts`; sus selectores (`.kind-fila` = 51, `Mostrando 9.?305`, botones "Activar todas"/"Desactivar todas", `#nota-punto`, `.ficha h2`) coinciden con lo que encontré.

## 1. Tabla de pasos

Leyenda: PASA / FALLA / INCONCLUSO. El número es el del paso en `resultados.json` (y el `NN` de la captura). "PASA (revisado)" = mi aserción automática falló por un supuesto mío, no de la app; lo verifiqué en el log/captura.

| # | Paso (como usuario) | Escritorio | Móvil |
|---|---|---|---|
| 1 | Home carga | PASA (01) 77 ms | PASA (01) 135 ms |
| 2 | Clic "Abrir el mapa interactivo" | PASA (02) 463 ms hasta `/mapa/` | PASA (02) 414 ms (tap) |
| 3 | Mapa listo: canvas Leaflet + 51 categorías + clusters + "Mostrando 1265 puntos" | PASA (03) +219 ms | PASA (03) 729 ms desde el clic |
| 4 | Panel colapsado (solo móvil) | n/a (fijo, 372 px) | PASA con defecto **D2** (04) |
| 5 | Sin login / sin registro (barrido DOM + modal) | PASA (04) sin coincidencias, 0 inputs password | PASA (05) sin coincidencias |
| 6 | Abrir panel con el asa | n/a | PASA (06) 516 ms, aria-expanded=true |
| 7 | Buscar "cajero" | PASA (05) 24 resultados en 92 ms | PASA (07) 24 resultados en 109 ms |
| 8 | Abrir primer resultado → ficha (nombre, tipo, zona, descripción) | PASA (06) 94 ms, "Cajero automático", shop, Port Gellhorn; sin descripción en el dato | PASA (08) 116 ms |
| 9 | "Marcar encontrado" | PASA (07) botón "✓ Encontrado"; localStorage `{"atm-001":{"e":true}}` | PASA (09) |
| 10 | Favorito | PASA (10) "★ Favorito" | PASA (09) |
| 11 | Nota | PASA (11) | PASA (10) (sin scroll, textarea visible) |
| 12 | Recargar → buscar de nuevo → sigue marcado | PASA (revisado) (08/09): ver nota A | PASA (revisado) (21) |
| 13 | Recargar → favorito y nota persisten | PASA (12) | PASA (21) |
| 14 | Volver a la lista de categorías | PASA (13) 51 cat, 6 activas | PASA (12) |
| 15 | "Activar todas" (tiempo + respuesta) | PASA (14) con defecto **D1**: ≥119 s | PASA (13) con defecto **D1**: ≥119 s y **incompleto** |
| 16 | "Desactivar todas" | PASA (15) 116 ms | PASA (14) 124 ms |
| 17 | Botón "Solo" de "Tiendas y servicios" | PASA (16) 448 ms, 1 categoría activa, 559 puntos | PASA (15) 564 ms |
| 18 | "Solo no encontrados" con atm-001 marcado | INCONCLUSO (17) ver nota B | INCONCLUSO (16) ver nota B |
| 19 | Abrir "Mi progreso" | PASA (18) | PASA (17) modal 236..576, 4 botones dentro de pantalla |
| 20 | Exportar archivo `gtall6-progreso.json` (JSON válido) | PASA (19) 57 ms; `app:gtall6, version:1, puntos.atm-001={e,f,n}` | PASA (18) 51 ms |
| 21 | "Borrar todo" con confirm | PASA (20) confirm nativo, "0 encontrados · 0 favoritos", localStorage `{}` | PASA (19) |
| 22 | Importar el archivo exportado | PASA (21) 41 ms, "Importados 1 puntos con progreso.", restaurado en localStorage | PASA (20) 37 ms |
| 23 | Cerrar modal y recargar: el progreso importado sigue | PASA (revisado) (22): "1 de 9305 encontrados" | PASA (revisado) (21) |
| 24 | Enlace directo `/mapa/?p=clothing-001` | PASA (revisado) (23): ficha "Stock 305", Tienda de ropa · Vice City | PASA (22) 985 ms, panel se abre solo |
| 25 | Header → Guías | PASA (24) 3 guías, + error JS **D3** | PASA (23) 3 guías |
| 26 | Abrir una guía (contenido + fuentes) | PASA (25) 7 secciones, 10 párrafos, 5 fuentes | PASA (24) 7/10/5, sin scroll horizontal |
| 27 | Header → Historia | PASA (26) 2 piezas | PASA (25) 2 piezas |
| 28 | Pieza con spoilers: aviso visible | PASA (27) aviso visible + chip "Contiene spoilers" | PASA (26) aviso visible (top=543) |
| 29 | Header → Acerca | PASA (28) "no está afiliada" + "Open GTA 6 Map" | PASA (27) |
| 30 | Header → Mapa (vuelta) | PASA (29) listo en 119 ms, progreso "1 de 9305" | PASA (28) listo en 207 ms |
| 31 | Offline: recarga de /mapa/ tras visita online | PASA (offline-03) 2,1 s, mapa con 32 clusters, SW sirve de caché | PASA (offline-03) 2,1 s |
| 32 | Offline: buscar "cajero" y abrir ficha | PASA (offline-04) ficha "Cajero automático" | PASA (offline-04) |
| 33 | Offline: navegar a /guias/ | PASA (offline-05) 3 tarjetas | PASA (offline-05) |

### Notas de verificación (para no confundir un falso negativo mío con un fallo de la app)

- **A) Recargar con `?p=` en la URL (pasos 08, 22, offline-02 en escritorio):** mi script esperaba ver la lista de categorías (`.kind-fila`) tras recargar, pero la app hace bien otra cosa: como la URL lleva `?p=atm-001`, al recargar abre la ficha del punto y la lista de categorías no se renderiza (`.kind-fila`=0). Las capturas `escritorio-08-recargar.png`, `escritorio-22-cerrar-y-recargar.png` lo muestran; en cambio en móvil la recarga (sin `?p=`, URL `/mapa/`) da lista + "1 de 9305 encontrados". El `.progreso-texto` muestra "9305" sin separador de miles (mi regex exigía "9.305"): el dato real es correcto (1 encontrado).
- **B) "Solo no encontrados" no se pudo medir:** usé la suma de los números de los clusters del DOM como contador de puntos visibles. Con "Solo" de "Tiendas y servicios": escritorio 52 clusters sum=541 (faltan 18 de 559 que se dibujan como marcadores sueltos en el canvas, no en clusters); móvil 16 clusters sum=97. Al marcar el checkbox la suma no cambió (541→541, 97→97) porque atm-001 cae entre esos puntos sueltos. No es prueba de fallo: el código sí excluye los encontrados (`src/components/MapaInterno.tsx:123`, `!(soloNoEncontradas && estado[id]?.e)`, y `onClick` del botón Encontrado llama `sincronizarVisibles()`). **Queda pendiente verificarlo de forma observable** (p.ej. con un punto que sí esté en un cluster, o zoom a nivel de marcador + comparación de píxeles).
- **C) Zoom en móvil:** el control de zoom es visible y recibe el toque (caja 10..44 × 66..136, hit-test propio), pero mi comprobación (comparar el `style` de `.leaflet-map-pane` antes/después) dio "sin cambio"; no es concluyente, no lo cuento como defecto.
- **D) Descripción de atm-001:** la ficha no muestra descripción porque el dato viene vacío (`puntos[5]=""` en `out/datos/puntos/shop.json`). La ficha de clothing-001 ("Stock 305") sí muestra descripción. No es fallo de UI; es dato.
- **E) En móvil, con el panel abierto y `?p=clothing-001`, el mapa visible es de 123 px** (panel top=179..812). Es el comportamiento esperado de una hoja inferior del 78 % de la pantalla.

## 2. Defectos

### D1 — "Activar todas" tarda ~2 minutos y en móvil no termina de dibujar el mapa · SEVERIDAD ALTA
Pasos: `/mapa/` → "Activar todas".
- Escritorio (1280×800): el chip cambia a "Mostrando 9305 puntos" y la UI responde (latencia máx. medida 99 ms), pero **a los 119 s de observación** la suma de clústeres era 9.299 de 9.305 (192 clústeres). `longtask` marcado: 1 de 53 ms.
- Móvil (375×812): **a los 118,5 s** la suma de clústeres era **2.890 de 9.305** (64 clústeres); faltaban ~6.400 puntos por dibujar. Latencia máx. UI 88 ms.
- En la misma corrida, pedir los 45 ficheros de puntos (`/datos/puntos/*.json`, 2,2 MB) no es lo lento: lo lento es montar los ~9.300 `CircleMarker` en el cluster.
- Capturas: `escritorio-14-activar-todas.png`, `movil-13-activar-todas.png`. Salida: `qa-salida.txt` líneas 14 y 43; `resultados.json → vistas.*.obs.activarTodas`.
- Mientras tanto "Desactivar todas" va bien: 116 ms (escritorio) / 124 ms (móvil).
- Pista de código: `src/components/MapaInterno.tsx:265-273` (`mostrarTodo` lanza 51 `activarKind` en paralelo), `198-222` (`crearMarcadores`), `113-130` (`sincronizarVisibles` recorre todo `marcadoresRef` en cada llamada → ~51 × N recorridos).
- Comparación: la lista de categorías tarda 0,6 s en estar lista y el mapa inicial (5 categorías, 1.265 puntos) 0,7 s. Solo "Activar todas" se dispara.

### D2 — Panel colapsado en móvil: el buscador queda cortado (4 px visibles) · SEVERIDAD MEDIA
Pasos: abrir `/mapa/` en 375×812 sin tocar el asa.
- La franja visible del panel es de 104 px (panel 708..812): asa 709..754, título "Mapa de Leonida" 755..775, crédito 779..798 y el input del buscador 808..855 → **solo 4 px del buscador dentro de la pantalla**; se ve un borde cortado. `.panel-cuerpo` empieza en 866 (fuera).
- El documento mide `scrollHeight` 1082 con viewport 812 (el panel sigue por debajo); `scrollWidth` = 375 (sin scroll horizontal).
- La atribución (682..700) y el zoom (66..136) sí quedan visibles y sin tapar.
- Captura: `movil-04-panel-colapsado.png` (también `movil-11-cerrar-panel-asa.png` en el mismo estado). Salida: `qa-salida.txt` línea 35, `resultados.json → vistas.movil.obs.panelColapsadoGeo`.
- Pista: `src/app/globals.css:1052-1068` (`transform: translateY(calc(100% - 104px))`) frente a la altura real de `.panel-tope` (asa + título + crédito + buscador ≈ 158 px).

### D3 — Error JS no controlado al navegar con el header desde `/mapa/?p=…` · SEVERIDAD MEDIA (sin impacto visible)
Pasos: abrir `/mapa/?p=clothing-001` y pulsar "Guías" en el header.
- `pageerror`: `Cannot read properties of undefined (reading 'save')` — 1 vez en escritorio (paso 24) y 1 vez en móvil (paso 23). Sin `console.error` asociado, sin peticiones ≥400, y la página de Guías carga bien (3 tarjetas).
- Capturas: `escritorio-24-nav-guias.png`, `movil-23-nav-guias.png`. Datos: `resultados.json → vistas.*.pageerrors`.
- No pude aislar el origen (no hay traza en el mensaje). Reproducible: ocurrió en las dos vistas la primera vez que se navega a /guias/ viniendo de /mapa/ con la ficha abierta.

### D4 — `out/` quedó a medias en dos recompilaciones durante la ventana de prueba · SEVERIDAD ALTA (bloqueante cuando ocurre)
- Build 23:30:55: `/mapa/` pide `/geo/base.json` → **404** (en `out/geo/` ya solo había `fondo.png`). Efecto: `.kind-fila` nunca aparece (timeout 60 s), consola `Failed to load resource: 404`, el panel cae en el error "mapa base". Captura del estado: ninguna (se corrigió antes de la corrida); salida del smoke en `build-cambiante.md`.
- Build 23:45:27: `out/geo/` pasa a `fondo.webp`; `curl /geo/fondo.png` → **404** (el nombre pedido por el build anterior). No verificado en navegador (fin de turno): **hay que comprobar si el build de 23:45 vuelve a estar roto**.
- Es un problema de proceso: se recompila `out/` sin avisar y sin correr el smoke; quien prueba se queda con un blanco móvil.

### D5 — Cosmético (móvil): plural y formato de números · SEVERIDAD BAJA
- Asa: "Puntos (9305) · 1 encontrados" (debería ser "1 encontrado"); el chip usa "9.305" y `.progreso-texto` usa "9305"; el progreso muestra "0 %" con 1 encontrado (redondeo, esperado). Captura `movil-11-cerrar-panel-asa.png`.

**Resumen de severidad:** 2 altos (D1, D4), 2 medios (D2, D3), 1 bajo (D5). + 1 pendiente de verificación (nota B).

## 3. Errores de consola y red

Durante la corrida sobre el build `ba74a5996bb4`:
- `console.error` / `console.warn`: **0** en escritorio, móvil y offline.
- Peticiones HTTP ≥ 400: **0** (`resultados.json → vistas.*.http` vacío; `requestfailed` vacío).
- `pageerror`: 1 por vista → D3.
- Offline: `requestfailed` esperados (fetch a red sin red) no aparecen como error visible; la consola quedó limpia.

## 4. Offline (opcional) — PASA

Contexto nuevo → `/mapa/` online → SW registrado y controlando (`controller=true`, 1 registro) → recarga online → `context.setOffline(true)` → recarga:
- Escritorio y móvil: la página carga desde caché (2,1 s), `leaflet=true`, 32 clústeres dibujados, título "Mapa interactivo de Leonida · GTAll6", sin error de navegación.
- Buscar "cajero" offline → ficha "Cajero automático" (datos servidos por el SW desde caché). `/guias/` offline → "Guías para Leonida", 3 tarjetas.
- Capturas: `*-offline-01..05-*.png`.

## 5. Tiempos observados (resumen)

| Acción | Escritorio | Móvil |
|---|---|---|
| Carga de home (`load`) | 77 ms | 135 ms |
| Clic "Abrir el mapa interactivo" → `/mapa/` | 463 ms | 414 ms |
| → mapa listo (canvas + 51 cat + clusters) | +219 ms (≈0,7 s total) | 729 ms total |
| Buscar "cajero" (24 resultados) | 92 ms | 109 ms |
| Abrir resultado → ficha | 94 ms | 116 ms |
| Abrir panel con asa | n/a | 516 ms (transición 240 ms) |
| "Activar todas" | ≥ 119 s (9.299/9.305) | ≥ 118,5 s (2.890/9.305, incompleto) |
| "Desactivar todas" | 116 ms | 124 ms |
| "Solo" categoría (559 puntos) | 448 ms | 564 ms |
| Exportar JSON | 57 ms | 51 ms |
| Importar JSON | 41 ms | 37 ms |
| Goto directo `/mapa/?p=clothing-001` → ficha | (timeout de mi espera; captura muestra ficha) | 985 ms |
| Offline: recarga de /mapa/ | 2,1 s | 2,1 s |

## 6. Criterios de aceptación (SPEC §12) tocados por T08

- §12.2 (home → mapa sin login → filtrar → buscar → abrir punto → marcar → recargar → sigue marcado → exportar JSON, en 375×812 y 1280×800): **PASA** en ambos tamaños, con los defectos D1/D2/D3 anotados. La parte de "filtrar categoría" (Solo) pasa; "Activar todas" pasa funcionalmente pero con D1.
- §12.3 (ninguna pantalla pide iniciar sesión): **PASA** — 0 coincidencias de "iniciar sesión/crear cuenta/registrarse/password" en home, /mapa/ y modal "Mi progreso"; 0 `input[type=password]`; el modal dice "sin cuentas ni servidores".
- §2 (progreso local primero, sobrevive recarga, export/import): **PASA**.

## 7. Veredicto global

**PASA CON DEFECTOS.**

Funcionalmente el mapa, la búsqueda, la ficha, el marcado, la persistencia, export/import, enlaces directos, guías, historia, acerca y offline funcionan en los dos tamaños, sin login y sin errores de consola/red. Los defectos son: un rendimiento grave en "Activar todas" (D1, ~2 min y en móvil deja el mapa a medias), un recorte visual del buscador en el panel colapsado móvil (D2), un error JS no controlado al navegar con el header (D3) y un `out/` que se recompila a medias durante la prueba (D4). D4 impide certificar "listo" hasta repetir la corrida sobre un build quieto.
