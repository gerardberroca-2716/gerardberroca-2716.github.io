Firma como ego@windows. Encargo de Arthur (coordinador GTAll6, autorizado por Duvan el 17-dic-2026).

Proyecto: C:\HelixCore\projects\equipo\gta6\ (web GTAll6: mapa interactivo de Leonida, guías e historia en español).
Lee primero: EQUIPO.md, spec/SPEC_V1.md (ya revisada por Skipper), spec/TABLERO.md, tickets/T09.md.

Eres revisor SOLO-LECTURA: no edites código ni datos; tu único archivo de salida es verificacion/T09.md (créalo).

Revisa el código que existe hoy (el sprint se adelantó: el repo ya compila, pasa lint+typecheck, 15 tests unit (pnpm test) y 10 E2E (pnpm test:e2e; el build está en out/ y hay un servidor estático en http://127.0.0.1:3100 si responde). Archivos clave:
- src/components/MapaInterno.tsx (mapa Leaflet + clusters + panel + ficha + modal Mi progreso)
- src/lib/progreso.ts, buscar.ts, datos.ts, contenido.ts, esquema.ts, tipos.ts
- src/app/layout.tsx, page.tsx, globals.css, mapa/page.tsx, guias/*, historia/*, acerca/page.tsx, sitemap.ts, robots.ts
- src/components/{SiteHeader,SiteFooter,MapaCliente,Articulo,RegistroSW}.tsx
- scripts/{preparar-datos.mjs,validar-datos.ts,iconos.mjs,servir.mjs}; public/{sw.js,manifest.webmanifest}; tests/unit/*, tests/e2e/*
- content/guias/*.mdx y content/historia/*.mdx (autor: Bob)

Tarea (en este orden):
1. ¿CUMPLE LA SPEC? (alcance): recorre spec/SPEC_V1.md y señala qué se cumple, qué NO (con §) y qué se desvía a propósito (p. ej. se usa Leaflet+canvas+markercluster en vez de MapLibre; CSS propio en vez de Tailwind; datos desde public/datos en vez de data/). Anota cada hueco como defecto o como "aceptado si Duvan lo firma".
2. ¿ESTÁ BIEN HECHO? Bugs reales, casos borde, seguridad (XSS en textos de datos — escapeHtml, innerHTML, URLs), persistencia (importar/exportar, notas, filtro "solo no encontrados"), accesibilidad (aria, foco, teclado), rendimiento (9305 marcadores con "Activar todas"), memoria/cleanup al desmontar el mapa, service worker (¿rompe algo?), export estático en Capacitor (rutas absolutas /datos/... ok?).
3. Corre las verificaciones que puedas tú mismo (pnpm lint, pnpm typecheck, pnpm test, pnpm test:e2e) solo para confirmar salidas, sin modificarlas.
Cada defecto con archivo:línea y severidad (BLOQUEANTE / MAYOR / MENOR / NIT). Veredicto final en verificacion/T09.md: APROBADO o RECHAZADO (con lista numerada si RECHAZADO). No arregles nada.

Al acabar responde SOLO con: veredicto, nº de defectos por severidad, y los 5 más importantes (archivo:línea + una línea). Nada más.