Firma como morty@windows. T16 — QA de la ola 3 (rediseño), encargo de Arthur, 18-dic-2026.

Árbol CONGELADO: commit `5cdbaa3`. Build `out/` servido en http://127.0.0.1:3100 (LOCAL; el push a GitHub Pages está pendiente, no hay URL pública nueva todavía). No recompiles ni edites código. Tu salida: `evidencia/T08/OLA3.md` + capturas `ola3-*.png`.

Prueba en escritorio 1280×800 y móvil 375×812:
1. **Mapa con teselas reales**: carga `/mapa/` → ¿se ven las teselas (no el fondo oscuro viejo)? anota nº de teselas OK/404 (los 404 en los bordes son esperados y NO deben ensuciar la consola si puedes evitarlo: informa cuántos hay y si Leaflet los oculta). Prueba zoom hasta el máximo (rueda/botones) y verifica que a zoom 5.5 sigue nítido (sobre-zoom de z5) y que el mapa no se rompe ni salen huecos feos. ¿`mapa.getZoom()` inicial correcto y vista centrada en Leónida?
2. **Categoría por URL**: `/mapa/?cat=flamingo` → solo esa categoría activa; chip "Mostrando N puntos" = 125; el resto de interruptores apagados. Y `/mapa/?cat=reales` (1.019). Y una inválida `?cat=xyz` → no rompe (destacadas).
3. **Iconos**: en el panel, cada fila muestra icono SVG (no emoji) — verifica que carga `/iconos/tipos/<kind>.svg` 200 y que visualmente pintan (no cuadritos vacíos). Ficha: chip con icono. Home: rejilla "Explora por categorías" con 12 tarjetas con icono, orden descendente por puntos; clic en una lleva a `/mapa/?cat=…` con esa categoría activa.
4. **Home**: hero con tarjeta de imagen (¿carga `/img/hero-mapa.webp` 200? ¿aspecto equilibrado en 1280 y 375?).
5. **Fix T15 regresión**: ficha de `clothing-001` NO tiene `<figure class="ficha-imagen-caja">` ni `<img>` externo a fbritoferreira; botón "Compartir enlace" con permiso de portapapeles → toast "Enlace copiado al portapapeles." visible; sin permiso → toast de error. Smoke normal (buscar "cajero", marcar encontrado, recargar, exportar).
6. **Offline**: con SW v2 tras visita online, corta la red: recarga `/mapa/` → carga y **buscar "cajero" devuelve resultados** (busqueda.json en precache). Anota si falla.
7. **Errores**: consola y HTTP≥400 (cuenta y explica cada tipo; los 404 de teselas fuera de rango se reportan aparte).

Actualiza la bitácora de `tickets/T16.md` (créalo si no existe). Al acabar responde SOLO con: veredicto (PASA / PASA CON DEFECTOS MENORES / FALLA), nº de defectos por severidad y los 3 más importantes con pasos. Nada más.
