<!-- 20261218-011206 turno de morty (384.7s, HTTP 200) -->

Veredicto: PASA CON DEFECTOS MENORES (commit 5cdbaa3, solo local :3100; todo en evidencia/T08/OLA3.md + 28 capturas ola3-*.png + ola3-resultados.json).

Defectos por severidad: 2 menores (O1, O2), 0 altos, 0 medios; 2 observaciones no-defecto (O3, O4).

Los 3 más importantes:
1. O1 (menor) — Scroll horizontal de 1 px en móvil en todas las páginas. Pasos: abrir / (o /guias/, /historia/, /acerca/, /mapa/) a 375×812 y mirar document.documentElement.scrollWidth → 376 con clientWidth 375. Culpable: .nav del header, right=376,1 (enlace "Acerca"); el logo nuevo mide 80 px. Captura ola3-movil-00-home.png (medida en ola3-offline2.txt).
2. O2 (menor) — Offline: abrir un punto de una categoría no visitada online falla en silencio. Pasos: online abrir /mapa/ (sin buscar), esperar SW v2 → setOffline(true) → recargar /mapa/ (carga: 52 categorías, 32 clústeres, 12 teselas de caché) → abrir asa → buscar "cajero" (salen 24 resultados) → tocar el primero. Esperaba la ficha; no pasa nada (la lista sigue), consola: ERR_FAILED en /datos/puntos/shop.json + warning "abrirPorId falló: TypeError: Failed to fetch", sin aviso al usuario. Causa: busqueda.json sí está en precache, pero /datos/puntos/<kind>.json solo se cachea al visitarse esa categoría (tras buscar y abrir online, offline sí da ficha "Cajero automático"). Captura ola3-offline-A.png.
3. O3 (observación) — 404 de teselas de borde en z0: en escritorio cada carga de /mapa/ pide 4 teselas inexistentes (columna x=3: 0,0,3 / 0,1,3 / 0,2,3 / 0,3,3) → 4 errores de consola y 4 HTTP 404 por carga (46 en la sesión, todos de teselas; 0 no-tesela). Cobertura del lienzo 100 % con las 12 válidas y fondo.webp debajo; Leaflet no oculta el error y el SW cachea además esos 404. En móvil 12/12 OK y 0 errores.
