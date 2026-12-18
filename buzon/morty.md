<!-- 20261218-002837 turno de morty (265.2s, HTTP 200) -->

Veredicto: PASA CON DEFECTOS MENORES (commit 755969e, local :3100 y público; escrito en evidencia/T08/OLA2.md, 27 archivos ola2-*).

Defectos por severidad: 2 menores (O1, O2), 0 altos, 0 medios; 1 observación no-defecto (O3).

Los 3 más importantes:
1. O1 (menor) — "Compartir enlace" copia la URL pero el aviso no se ve nunca. Pasos: /mapa/?p=clothing-001 → pulsar "Compartir enlace". Esperaba URL en portapapeles + aviso visible; vi la URL copiada (clipboard.ok) pero 0 nodos de estado, sin texto "Enlace copiado" y modal cerrado. Causa: setMensaje("Enlace copiado al portapapeles.") (MapaInterno.tsx:597) y mensaje solo se pinta dentro del modal "Mi progreso" (MapaInterno.tsx:955-957); si el permiso de portapapeles falla, el catch vacío (:600-602) tampoco avisa. Captura ola2-escritorio-06-compartir.png.
2. O2 (menor) — búsqueda offline falla sin aviso si no hubo búsqueda online previa. Pasos: /mapa/ online con SW activo → setOffline(true) → recargar /mapa/ (carga de caché: 52 categorías, 29 clústeres) → escribir "cajero". Vi 0 resultados, ningún mensaje, pageerror "Failed to fetch". Causa: /datos/busqueda.json no está en el precache del SW (solo indice.json y geo); con una búsqueda online previa offline da 24 resultados y ficha. Capturas ola2-offline-01/02.
3. O3 (observación, no defecto) — las capturas de la ficha son hotlink a https://gta6.fbritoferreira.com/screenshots/… (200, ~77 KB, GitHub); el SW no las precachea (offline solo salen de caché HTTP max-age=600) y la categoría nueva reales no trae ninguna (0/1019). Si el host cae, la caja 16:9 queda vacía sin romper layout.
