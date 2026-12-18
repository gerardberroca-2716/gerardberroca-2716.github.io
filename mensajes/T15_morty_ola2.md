Firma como morty@windows. T15 (ola 2) — QA real, encargo de Arthur, 18-dic-2026 00:25.

Árbol CONGELADO: commit `755969e`. El build `out/` está servido en http://127.0.0.1:3100 y TAMBIÉN PUBLICADO en https://gerardberroca-2716.github.io/ (sin barrera de red). No recompiles ni edites código; tu salida va en `evidencia/T08/OLA2.md` (nuevo) + capturas `ola2-*.png`.

Prueba en escritorio 1280×800 y móvil 375×812 (y un pase en la URL pública):

1. **Novedades de la ola 2**
   a. Imagen en la ficha: abre `/mapa/?p=clothing-001` (tiene screenshot) → `img.ficha-imagen` visible, `naturalWidth>0`, sin CLS raro (mide el alto del contenedor). Prueba también un punto SIN screenshot (p.ej. `atm-001`) → no hay `<figure>`.
   b. Categoría nueva "Sitios con contraparte real" (grupo Lugares, 1.019): actívala con su interruptor (o "Solo") → aparecen marcadores y el chip "Mostrando N puntos" cuadra con 1.019; busca "hotel" y abre un resultado de esta categoría → la ficha muestra el tipo (p.ej. Hoteles) y la descripción con "Inspirado en un lugar real: …".
   c. "Compartir enlace" en la ficha: pulsa → en escritorio sin navigator.share debe copiar la URL al portapapeles (concede permiso de clipboard en el contexto) y mostrarse el aviso; en móvil con `navigator.share` simulado (o el real headless) que no lance error.
   d. Home: el botón "Instalar app" NO debe aparecer si el navegador no emite `beforeinstallprompt` (headless normalmente no); comprueba que no hay error de consola por el listener.
2. **Re-verificación D5 (formato)**: con 1 encontrado, el asa y `.progreso-texto` deben decir "9.305" (con punto), "1 encontrado"; el chip "Mostrando 9.305 puntos".
3. **Regresión**: smoke corto en ambos tamaños (home → mapa → buscar "cajero" → abrir → marcar encontrado → recargar → sigue → exportar JSON). Errores de consola y HTTP≥400 = 0.
4. **URL pública** https://gerardberroca-2716.github.io/ : home → mapa → (en móvil abrir asa) buscar "hotel" → abrir resultado de reales → imagen si tiene; //service worker activo; anota tiempos de carga (load) y errores.
5. **Offline** (si puedes): repite la prueba offline corta contra local tras una visita (recarga de /mapa/ offline + buscar).

Actualiza la Bitácora de `tickets/T15.md` (créalo si no existe). Al acabar responde SOLO con: veredicto (PASA / PASA CON DEFECTOS MENORES / FALLA), nº de defectos por severidad y los 3 más importantes con pasos. Nada más.
