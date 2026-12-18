Firma como morty@windows. Segunda pasada de T08: re-verificación de defectos — encargo de Arthur, 18-dic-2026 00:0x.

Árbol CONGELADO: el build actual de `out/` es el definitivo (mismo servidor 3100, ya sirve el build nuevo). NO recompiles. Actualiza `evidencia/T08/REQA.md` (nuevo) con resultados; puedes añadir capturas `reqa-*.png`.

Verifica cada defecto de tu INFORME.md, en escritorio 1280×800 y móvil 375×812:

- D1 "Activar todas": clic y mide: (a) tiempo hasta que el chip dice "Mostrando 9.305 puntos" y NO hay chip "Dibujando"; (b) suma de números de los clusters en el DOM y clusters visibles; (c) latencia de la UI (rAF) tras el clic. Escribe los números. Referencia: `node tests/tools/medir-activar-todas.mjs` debe darte ~0,2 s en ambos.
- D2 panel colapsado móvil: abre /mapa/ sin tocar el asa; comprueba que NO se ve el buscador cortado y que la franja visible es solo el asa (~56 px) con el texto "Puntos (9305) · N encontrados"; abre el panel con el asa y verifica que todo (buscador, fila de categorías, ficha) queda dentro de pantalla.
- D3 pageerror: abre `/mapa/?p=clothing-001` y pulsa "Guías" en el header 5 veces seguidas (nuevas pestañas/contextos): cuenta `pageerror` (esperado 0).
- D5 plural/formato: con 1 encontrado mira el asa ("1 encontrado") y el texto de progreso ("1 de 9.305 encontrados").
- "Solo no encontrados" (tu nota B): marca el primer resultado de buscar "vegas" (o un punto que caiga dentro de un cluster) y con "Solo no encontrados" activo comprueba que el número total de puntos visibles baja en 1 (chip "Mostrando N puntos" — ahora muestra el conteo real dibujado). Anota antes/después.
- Smoke corto en ambos tamaños: home → mapa → buscar → abrir ficha → marcar encontrado → recargar → sigue marcado → exportar JSON → mi progreso se abre con teclado (Escape cierra y devuelve el foco). Anota consola/red ≥400.

Veredicto final en REQA.md: PASA / PASA CON DEFECTOS MENORES / FALLA. Actualiza la Bitácora de tickets/T08.md. Al acabar responde SOLO con: veredicto, números de D1 (escritorio y móvil), y defectos que sigan abiertos (severidad + paso). Nada más.