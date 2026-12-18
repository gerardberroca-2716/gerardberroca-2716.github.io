# T08 — REQA (re-verificación de defectos) · morty@windows · 18-dic-2026 00:0x

- **Qué es:** segunda pasada sobre el árbol CONGELADO. No recompilé nada; servidor :3100 ya arriba (`out/`).
- **Build probado:** sha256(12) **`e1c30ffe3a82`** — `out/mapa/index.html` 2026-12-17 23:52:31, `out/index.html` 23:52:31, `sw.js` 23:44:55, último chunk 23:52:23. Comprobado al empezar y al acabar: **igual** (no cambió durante la pasada).
- **Scripts:** `evidencia/T08/reqa.mjs` (D1, D2, D3, D5, Solo no encontrados, smoke escritorio), `evidencia/T08/reqa-movil.mjs` (Solo no encontrados + smoke móvil, porque en móvil el panel arranca colapsado y el buscador está oculto hasta abrir el asa). Salidas: `reqa-salida.txt`, `reqa-movil-salida.txt`, `reqa-resultados.json`, `reqa-movil-resultados.json`. Herramienta de referencia: `tests/tools/medir-activar-todas.mjs` → `reqa-tool-activar-todas.txt`.
- **Capturas nuevas:** `reqa-*.png` (D1 escritorio/móvil, D2 colapsado/abierto/ficha, D3 Guías, D5 asa 1 encontrado, Solo no encontrados antes/después en ambos, smoke mapa/ficha/recarga/export y tras Escape).

## Resultados por defecto

### D1 — "Activar todas" · CERRADO (antes: ≥119 s y 2.890/9.305 en móvil)

| Medida | Escritorio 1280×800 | Móvil 375×812 |
|---|---|---|
| Tool de referencia `medir-activar-todas.mjs`: msHastaUiLibre / msHastaTerminarDibujo | 69 ms / **196 ms** | 23 ms / **210 ms** |
| REQA: clic → chip "Mostrando 9.305" y **sin** chip "Dibujando" | **198 ms** | **194 ms** |
| Latencia rAF tras el clic (2 frames) | 28 ms | 22 ms |
| Peor hueco entre frames (rAF) durante el proceso | 33 ms | 33 ms |
| Frames registrados | 85 | 84 |
| Chip final | "Mostrando 9305 puntos" | "Mostrando 9305 puntos" |
| Clústeres visibles / suma de sus números | 39 / **9.302** | 38 / **9.300** |
| Ficheros de datos pedidos | 45 (`/datos/puntos/*.json`) | 45 |

- La suma de clústeres es 9.302 (esc.) y 9.300 (móvil) porque 3 y 5 puntos del total caen fuera de cualquier radio de clúster y se dibujan sueltos en el canvas (no es un fallo: el chip cuenta 9.305 dibujados).
- La UI responde: latencia rAF ≤ 33 ms en ambos tamaños.
- Observación: el texto es "9305" sin separador de miles (`Intl.NumberFormat("es-ES")` no agrupa 4 cifras) — la referencia hablaba de "Mostrando 9.305"; el número es correcto.
- Capturas: `reqa-escritorio-d1-activar-todas.png`, `reqa-movil-d1-activar-todas.png`.

### D2 — Panel colapsado móvil · CERRADO

- `/mapa/` en 375×812 sin tocar el asa: panel con `top=757` → franja visible de **55 px** (757..812). Asa 757..802 visible, texto "Puntos (9305) · 0 encontrados", hit-test → ella misma. `.panel-tope` con `visibility: hidden` y `#buscador-mapa` `visibility: hidden` (top 856..903, fuera de pantalla) → **no se ve el buscador cortado**. Atribución 682..700 y zoom 66..136 visibles y sin tapar. `scrollWidth`=375.
- Abierto con el asa: panel 179..812; `.panel-tope` visible; buscador 278..326 visible (hit-test propio); ficha 351..658, acciones 490..525, textarea de nota 535..609 → **todo dentro de 375×812**, `scrollWidth` 375.
- Capturas: `reqa-movil-d2-panel-colapsado.png`, `reqa-movil-d2-panel-abierto.png`, `reqa-movil-d2-ficha.png`.

### D3 — pageerror al pulsar "Guías" desde `/mapa/?p=clothing-001` · CERRADO

- 5 contextos nuevos por tamaño, `/mapa/?p=clothing-001` → clic en "Guías" (header) → espera a `.lista-piezas .tarjeta h3 a`: **escritorio 0/5 pageerror, móvil 0/5**; 0 errores de consola; 0 HTTP ≥400. Captura: `reqa-escritorio-d3-guias.png`.

### D5 — plural y formato · PARCIAL (queda solo lo cosmético del separador)

- Asa con 1 encontrado: **"Puntos (9305) · 1 encontrado"** ✓ (antes decía "1 encontrados").
- Texto de progreso: **"1 de 9305 encontrados 0%"** — plural bien; el total sale sin separador de miles (la referencia decía "1 de 9.305"). Cosmético.
- Captura: `reqa-movil-d5-asa-1-encontrado.png`.

### Nota B — "Solo no encontrados" · CERRADO (medido)

- La búsqueda "vegas" del encargo da **0 resultados** en el dataset; usé "vegan" (2 resultados, categoría "Comida, bares y clubes").
- Punto marcado: **"VIVI's Vegan Deli & Bakery"** (`cafe-takeout-023`, URL `?p=cafe-takeout-023`).

| | antes de marcar el filtro | con "Solo no encontrados" | al desmarcar |
|---|---|---|---|
| Escritorio: chip "Mostrando N puntos" | 464 (suma clústeres 447) | **463** en 255 ms (suma 446) | 464 |
| Móvil: chip "Mostrando N puntos" | 464 (suma clústeres 139) | **463** en 263 ms (suma 138) | 464 |

- Baja exactamente 1 punto en ambos tamaños; al desmarcar vuelve a 464. Capturas: `reqa-{escritorio,movil}-solo-antes.png` y `-despues.png`.

## Smoke corto (ambos tamaños)

| Paso | Escritorio | Móvil |
|---|---|---|
| Home | OK h1 "El mapa de GTA 6 en español, abierto y s…" | OK |
| Clic → /mapa/ listo | OK 522 ms | OK 527 ms (asa "Puntos (9305) · 0 encontrados") |
| Abrir panel con asa | n/a | OK ("Contraer") |
| Buscar "cajero" | OK 24 resultados | OK 24 resultados |
| Ficha | OK "Cajero automático · 🛍 Tiendas y servicios" | OK |
| Marcar encontrado | OK "✓ Encontrado" | OK "✓ Encontrado" |
| Recargar → sigue marcado | OK 856 ms (`?p=atm-001`) | OK 877 ms (`?p=atm-001`) |
| Volver a la lista | "1 de 9305 encontrados 0%" | "1 de 9305 encontrados 0%" |
| "Mi progreso" con teclado (Enter) | abre, foco dentro en "Exportar archivo" | igual |
| Escape | cierra y devuelve el foco a "Mi progreso (0 ★)" | igual |
| Exportar | `gtall6-progreso.json`, app=gtall6, v=1, puntos `["atm-001"]` `{"e":true}` | igual |

Consola / red en toda la pasada (D1, D2, D3×10, Solo×2, smoke×2): **0** errores o warnings de consola, **0** pageerror, **0** peticiones HTTP ≥400, **0** requestfailed.

## Defectos que siguen abiertos

| ID | Severidad | Defecto | Paso para reproducir |
|---|---|---|---|
| D5 (resto) | Baja (cosmético) | El total de puntos no lleva separador de miles: "9305" (asa, chip, progreso) donde la referencia dice "9.305". El plural "1 encontrado" ya está corregido. Causa: `MapaInterno.tsx:15-16` `Intl.NumberFormat("es-ES")` no agrupa números de 4 cifras. | Abrir `/mapa/`, marcar un punto como encontrado, mirar el asa ("Puntos (9305) · 1 encontrado") y `.progreso-texto` ("1 de 9305 encontrados 0%"). |

D1, D2, D3: cerrados con medición. Nota B: cerrada (baja 1 punto, 464→463).

## Veredicto final

**PASA CON DEFECTOS MENORES** (solo D5 cosmético). D1 (rendimiento), D2 (panel móvil) y D3 (pageerror) quedan cerrados sobre el build congelado `e1c30ffe3a82`; D4 (build inestable) no aplica a esta pasada porque `out/` no cambió durante la prueba (sha igual al inicio y al final).
