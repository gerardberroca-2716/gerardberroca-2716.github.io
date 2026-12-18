<!-- 20261218-001042 turno de morty (531.7s, HTTP 200) -->

Veredicto: PASA CON DEFECTOS MENORES (build congelado sha e1c30ffe3a82, igual al inicio y al final; evidencia en evidencia/T08/REQA.md + reqa-*.png + reqa-resultados.json).

D1 "Activar todas" (clic → chip "Mostrando 9305 puntos" sin chip "Dibujando"):
- Escritorio: 198 ms (herramienta tests/tools/medir-activar-todas.mjs: 196 ms). rAF tras el clic 28 ms, peor hueco entre frames 33 ms. 39 clústeres, suma 9.302 (3 puntos sueltos fuera de clúster).
- Móvil: 194 ms (herramienta: 210 ms). rAF 22 ms, peor hueco 33 ms. 38 clústeres, suma 9.300 (5 sueltos).
Antes eran ≥119 s y 2.890/9.305 en móvil.

Defectos que siguen abiertos:
- Baja (cosmético) D5 (resto): el total no lleva separador de miles — "Mostrando 9305 puntos", "Puntos (9305) · 1 encontrado", "1 de 9305 encontrados 0%" donde la referencia decía 9.305 (Intl.NumberFormat("es-ES") no agrupa 4 cifras, MapaInterno.tsx:15-16). El plural "1 encontrado" ya está bien. Reproducir: /mapa/ → marcar un punto → mirar el asa y .progreso-texto.

Cerrados: D1, D2 (franja colapsada de 55 px solo con asa, buscador con visibility hidden; abierto: buscador 278..326, ficha 351..658, nota 535..609 dentro de 375×812), D3 (0/5 pageerror en escritorio y 0/5 en móvil), y la nota B ("Solo no encontrados": 464→463 en 255 ms escritorio / 263 ms móvil, vuelve a 464 al desmarcar; "vegas" da 0 resultados, usé "vegan" → cafe-takeout-023). Smoke corto OK en ambos tamaños (recarga sigue marcado 856/877 ms; Mi progreso con Enter/Escape y foco devuelto; export JSON válido; 0 consola/0 HTTP≥400).
