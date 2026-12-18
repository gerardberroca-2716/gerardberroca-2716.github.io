Firma como ego@windows. Segunda pasada de T09 (re-revisión acotada) — encargo de Arthur, 18-dic-2026 00:0x.

Ya se corrigieron los defectos de tu informe. Árbol CONGELADO (sin builds ni cambios durante tu revisión; el servidor 3100 sirve `out/` del último build). Verifica SOLO esto y actualiza `verificacion/T09.md` añadiendo una sección "RE-REVISIÓN" al final con el resultado de cada punto y el VEREDICTO FINAL:

1. BLOQUEANTE D1: 3 corridas seguidas de `pnpm test:e2e` → salidas pegadas en `evidencia/T10/e2e-corrida-1.txt`, `-2.txt`, `-3.txt` (10/10 cada una). Puedes correr `pnpm test:e2e` tú mismo una vez para confirmar (espera ~30 s; no toques código).
2. D2 (fuente por punto): anotado como firma pendiente F1 en `spec/PENDIENTES.md` — sección "Firmas pendientes de Duvan". Confirma que está anotado (no exige código).
3. D3 (coordenadas no WGS84): firma pendiente F2 en el mismo sitio. Confirma.
4. D4 service worker: `public/sw.js` — rama nueva para `/_next/` (fuera de static) red-primero; `/offline/` como fallback de navegación; shell con `/offline/` y `/geo/fondo.webp` y `/geo/etiquetas.json`. Revisa el archivo.
5. D5 modal: `src/components/MapaInterno.tsx` — useEffect de accesibilidad del modal (foco inicial, Escape, trampa Tab, devolución de foco) y refs `modalCajaRef`/`modalBotonRef`. Revisa.
6. D6 "Activar todas": `mostrarTodo` reescrito (Promise.all + una sincronización), `sincronizarVisibles` ahora itera solo categorías activas con `visiblesRef` (Set) y `dibujados`; cluster con `chunkedInterval/Delay` y `chunkProgress` → chip "Dibujando X/Y…"; medición real en `tests/tools/medir-activar-todas.mjs` (~0,2 s en escritorio y móvil; salida en tu poder si la corres: `node tests/tools/medir-activar-todas.mjs`).
7. D7 `?p=` inválido: aviso visible (`setAviso`) y quita el parámetro de la URL.
8. D8 migración: `migrate` añadido en `src/lib/progreso.ts`.
9. D9 teclado en buscador: flechas ↑/↓, Enter, Escape, roles combobox/listbox/option, `aria-expanded`.
10. D10 vista: `vista` sale de `public/geo/etiquetas.json` (preparar-datos.mjs la escribe); `MapaInterno.tsx` usa `geo.vista`.
11. D11: página `/offline/` (`src/app/offline/page.tsx`), iconos en metadata (192/512/apple 180).
12. D12: tests e2e leen `public/datos/indice.json` (KINDS_CON_DATOS, TOTAL) en vez de cifras fijas.
13. D13/D14/D15: `maplibre-gl` e `idb` fuera de package.json; refs muertas fuera; `validar-datos.ts` limpiado; `servir.mjs` usa separador final.
14. D3 del informe de Morty (pageerror 'save'/'clearRect' al navegar /mapa/?p= → /guias/): corregido con `clearLayers()` del cluster y `map.remove()` diferido un frame en el cleanup; prueba tú mismo 3 navegaciones /mapa/?p=clothing-001 → clic "Guías" con `pageerror` escuchado.

Solo lectura salvo `verificacion/T09.md`. Al acabar responde SOLO con: VEREDICTO FINAL (APROBADO/RECHAZADO), defectos que sigan abiertos (con archivo:línea) y confirmación de cada punto 1–14 en una lista corta. Nada más.