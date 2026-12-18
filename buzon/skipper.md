<!-- 20261217-224327 turno de skipper (232.0s, HTTP 200) -->

Rutas escritas:
- C:\HelixCore\projects\equipo\gta6\spec\SPEC_V1.md (corregida, cambios marcados `<!-- skipper -->`)
- C:\HelixCore\projects\equipo\gta6\spec\TABLERO.md
- C:\HelixCore\projects\equipo\gta6\spec\PENDIENTES.md
- C:\HelixCore\projects\equipo\gta6\tickets\T02.md (estado para-revisar, bitácora actualizada)

Decisión SSR/export: sitio 100 % estático con `output: "export"` de Next (sin SSR ni ISR; HTML, datos y sitemap se generan a cada build), porque es lo que exige Capacitor (`webDir: out/`, T07) y simplifica deploy y offline.

Cambios de fondo a la spec:
1. Decisión única de build estático (`output: "export"`) escrita en §3, con consecuencias aceptadas (rebuild para actualizar contenido, `generateStaticParams` en `/guias/[slug]`, sin API routes, contador de home a build) y coherencia con T07 y §12.6.
2. Persistencia resuelta a una sola opción: localStorage (zustand persist) — quitado IndexedDB/`idb` de v1, que contradecía §7 y T05; IndexedDB pasa a PENDIENTES P7.
3. Coordenadas con formato único verificable: `[lon,lat]` WGS84 (orden GeoJSON/MapLibre); eliminado el `| {x,y}` ambiguo; validación de rango contra el mapa base elegido y fuente https.
4. Recorte de semilla: mínimo 30 puntos con fuente en v1 en vez de 60 (T01 solo puede sembrar 10–20 ejemplos citables; exigir 60 en sprint 1 no era verificable) — meta 60 movida a PENDIENTES P2; anotado en el tablero para que Bob trabaje contra la spec.
5. Lighthouse con protocolo de medición real y umbrales duros: se mide sobre `out/` servido con `npx serve out` en emulación mobile; duros Accessibility/BP/SEO ≥ 95 y Performance ≥ 85, con ≥ 90 como objetivo no bloqueante.
