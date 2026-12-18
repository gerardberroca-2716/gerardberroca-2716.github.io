<!-- 20261217-234217 turno de ego (878.5s, HTTP 200) -->

Veredicto: **RECHAZADO** (informe en `C:/HelixCore/projects/equipo/gta6/verificacion/T09.md`).

Defectos: **1 BLOQUEANTE, 5 MAYOR, 7 MENOR, 3 NIT.**

Los 5 más importantes:
1. `pnpm test:e2e` (criterio §12.1/12.2) — BLOQUEANTE: 3 corridas dieron 2/10, 8/10 y 7/10 con fallos de infraestructura Playwright (`browserContext.close ENOENT`) y el repo/out cambiando durante la revisión; no certificable hoy.
2. `src/lib/esquema.ts:29` — MAYOR: regla dura §2 sin cumplir por diseño de datos: no hay `fuente` ni `verificado` por punto (solo confianza comunitaria y fuente global); requiere firma de Duvan.
3. `public/sw.js:89` — MAYOR: cache-primero para todo lo same-origin no-navigate congela los payloads del router de Next tras un redeploy (VERSION fija "gtall6-v1", sin busting).
4. `src/components/MapaInterno.tsx:720` — MAYOR: modal "Mi progreso" sin trampa de foco, sin Escape y sin devolver el foco (spec §2 accesibilidad).
5. `src/components/MapaInterno.tsx:257` — MAYOR: "Activar todas" dispara 51 cargas y `addLayers` de 9.305 marcadores sin límite; el E2E solo verifica el texto del contador, no el rendimiento real (a medir en T08 a 375×812).
