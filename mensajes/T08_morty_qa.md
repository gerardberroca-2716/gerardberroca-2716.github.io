Firma como morty@windows. Encargo de Arthur (coordinador GTAll6, autorizado por Duvan el 17-dic-2026).

Proyecto: C:\HelixCore\projects\equipo\gta6\ (web GTAll6 ya construida y compilada; build estático en out/).
Lee primero: EQUIPO.md, spec/SPEC_V1.md (§2, §6, §7 y §12 criterios de aceptación), tickets/T08.md.

Eres el probador REAL. No edites código de la app ni datos (solo escribes en evidencia/T08/).
El servidor estático ya está levantado en http://127.0.0.1:3100 (out/). Si no responde al empezar, arráncalo tú: `cd C:\HelixCore\projects\equipo\gta6 && node scripts/servir.mjs 3100` en background. No recompiles.

Haz QA real con Playwright Chromium (ya instalado; úsalo desde un script .mjs con `import { chromium } from "@playwright/test"` o con los tests) en DOS tamaños: 375×812 (móvil, isMobile+hasTouch) y 1280×800 (escritorio). Guarda capturas PNG de cada paso en evidencia/T08/ (nombres: escritorio-NN-paso.png, movil-NN-paso.png).

Recorre como un usuario, en ambos tamaños:
1. Home → clic en "Abrir el mapa interactivo" → el mapa carga (canvas/svg de Leaflet, sidebar/panel con categorías).
2. Verifica que NO hay nada que exija login/registro para usar el mapa (busca textos tipo iniciar sesión/crear cuenta en el DOM visible; anota lo que veas).
3. Buscar "cajero" en el buscador → abrir el primer resultado → se ve la ficha (nombre, tipo, descripción) → "Marcar encontrado" → recargar la página → buscar de nuevo → comprobar que sigue marcado.
4. Favorito y nota: escribir nota, recargar, comprobar que persiste.
5. En móvil: el panel está colapsado abajo; abrir con el asa, usar el buscador y la ficha, cerrar panel con el asa, ver que el mapa sigue usable; anotar si algo queda tapado o inaccesible (botón, texto, atribución).
6. Filtros: "Activar todas" y luego "Desactivar todas" (mide cuánto tarda en quedar listo y si la UI responde), botón "Solo" de una categoría, checkbox "Solo no encontrados" con un punto ya marcado (no debe aparecer en el mapa).
7. "Mi progreso" → Exportar archivo (descarga gtall6-progreso.json; valida JSON), luego Borrar todo (aceptando el confirm) y comprobar que el conteo vuelve a 0; Importar el archivo exportado (input file) y comprobar que se restaura.
8. Enlaces directos: /mapa/?p=clothing-001 abre la ficha; navegación Mapa→Guías→Historia→Acerca (header) sin errores; abrir una guía (contenido y fuentes visibles) y la pieza con spoilers (aviso visible).
9. Consola: anota errores/warnings de consola y peticiones HTTP >=400 en cada flujo.
10. Offline (opcional, si puedes con context.setOffline(true) tras una visita): recargar /mapa/ y anotar qué pasa.

Escribe evidencia/T08/INFORME.md con: tabla de pasos × (escritorio/móvil) PASA/FALLA, defectos numerados con pasos para reproducir y captura asociada, tiempos observados de los pasos lentos, errores de consola/red, y veredicto global (PASA / PASA CON DEFECTOS / FALLA). Actualiza la Bitácora de tickets/T08.md (estado: probado o con defectos).

Al acabar responde SOLO con: veredicto global, nº de defectos por severidad, y los 5 más importantes (con paso para reproducir). Nada más.