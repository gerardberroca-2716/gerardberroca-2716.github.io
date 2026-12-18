<!-- 20261217-234750 turno de morty (1211.8s, HTTP 200) -->

Veredicto global: PASA CON DEFECTOS (corrida real Playwright Chromium sobre out/ en :3100, build sha ba74a5996bb4; 1280×800 y 375×812 isMobile+hasTouch; evidencia en evidencia/T08/INFORME.md + 68 PNG + qa-salida.txt + resultados.json).

Defectos por severidad: 2 altos, 2 medios, 1 bajo (y 1 punto sin verificar: "Solo no encontrados").

Los 5 más importantes:

1. ALTO — D1 "Activar todas" tarda ~2 minutos y en móvil no termina de dibujar. Reproducir: /mapa/ → pulsar "Activar todas". Esperaba el mapa completo en pocos segundos; vi el chip "Mostrando 9305 puntos" al instante y la UI respondiendo (latencia máx 99 ms), pero a los 119 s de observación había 9.299/9.305 puntos en clústeres en escritorio (192 clústeres) y solo 2.890/9.305 en móvil (64 clústeres, faltaban ~6.400). Capturas: escritorio-14-activar-todas.png, movil-13-activar-todas.png. Pista: MapaInterno.tsx:265-273 (mostrarTodo lanza 51 activarKind en paralelo) + 113-130 (sincronizarVisibles recorre todo marcadoresRef en cada llamada).

2. ALTO — D4 out/ recompilado a medias durante la prueba: el build de 23:30:55 pedía /geo/base.json (404) y /mapa/ no cargaba (0 categorías, error "mapa base", consola 404); el de 23:45:27 cambia a fondo.webp y /geo/fondo.png da 404. Reproducir: curl -o /dev/null -w "%{http_code}" http://127.0.0.1:3100/geo/fondo.png → 404. No pude certificar el build actual; hay que repetir la corrida (node evidencia/T08/qa-t08.mjs) sobre un out/ quieto. Detalle en evidencia/T08/build-cambiante.md.

3. MEDIO — D2 panel colapsado en móvil corta el buscador. Reproducir: abrir /mapa/ a 375×812 sin tocar el asa. Esperaba la franja de 104 px con asa + título; vi además el input del buscador en y=808..855 (solo 4 px dentro de la pantalla, borde cortado) y el documento con scrollHeight 1082 > 812. Captura: movil-04-panel-colapsado.png. Pista: globals.css:1052-1068 (translateY(calc(100% - 104px)) frente a ~158 px de .panel-tope).

4. MEDIO — D3 error JS no controlado al navegar con el header desde /mapa/?p=…. Reproducir: abrir /mapa/?p=clothing-001 → clic en "Guías". Esperaba navegación limpia; vi pageerror "Cannot read properties of undefined (reading 'save')" (1 vez en escritorio, 1 en móvil), sin console.error ni HTTP ≥400 y con la página cargando bien. Capturas: escritorio-24-nav-guias.png, movil-23-nav-guias.png.

5. BAJO — D5 cosmético en móvil: el asa dice "Puntos (9305) · 1 encontrados" (plural), el chip usa "9.305" y el progreso "9305". Captura: movil-11-cerrar-panel-asa.png.
