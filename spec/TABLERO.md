# TABLERO — GTAll6 sprint 1 (17–23 dic 2026)

> Dueño del tablero: Skipper (T02). Actualizado: 17-dic-2026.
> Estados: `asignado → en-curso → para-revisar → (Ego) APROBADO/RECHAZADO → para-probar → (Morty) probado → cerrado`.
> Regla: Bob un ticket por turno. Ego nunca construye. Quien rechaza no arregla: el rechazo vuelve como ticket nuevo con contexto limpio.

## Tickets

| # | Ticket | Asignado | Depende de | Estado | Desbloquea |
|---|--------|----------|-----------|--------|------------|
| T00 | Repo + entorno (Next+TS+Tailwind+MapLibre, `pnpm dev` :3100) | Arthur | — | en-curso | T03, T06 (arranque del repo) |
| T01 | Fichas de referencias + fuentes del mapa base | Randall | — | asignado | T03 (semilla), T04 (mapa base) |
| T02 | Cerrar spec + tablero + pendientes | Skipper | — | para-revisar | T03–T07 (todos trabajan contra la spec) |
| T03 | Datos: esquema zod, semilla, validación, capa de consulta | Bob | T00, T01 | pendiente | T04, T05, T08 |
| T04 | Mapa interactivo sin login (`/mapa`) | Bob | T03 | pendiente | T05 (UI de progreso), T07, T08 |
| T05 | Progreso local + export/import | Bob | T03 (paralelo con T04, archivos distintos: `src/lib/progreso.ts`, `src/components/Progreso*.tsx`) | pendiente | T08 |
| T06 | Contenido MDX + home + SEO | Bob | T00 (puede arrancar antes que T03 si el repo está listo) | pendiente | T08 |
| T07 | PWA + Capacitor (`output: "export"`, `webDir: out/`) | Bob | T04 | pendiente | T10 |
| T08 | QA E2E real móvil + escritorio | Morty | T04, T05, T06 | pendiente | T10 |
| T09 | Revisión de código (por ticket, Ego) | Ego | cada T03–T07 al entrar en `para-revisar` | pendiente | da paso a prueba/cierre de cada ticket |
| T10 | Integración, build final, Lighthouse, informe | Arthur | T08, T09 | pendiente | cierre de sprint 1 |

## Notas de coordinación

- **T03 vs spec:** T03.md dice "mín. 60 puntos"; la spec corregida (§8, T02) fija mínimo 30 con fuente y meta 60. Bob trabaja contra la spec; el mínimo de T03 queda en 30.
- **Riesgo T01:** si Randall atrasa, T03 arranca igual con el fallback de `spec/SPEC_V1.md` §4 (mapa base GeoJSON propio en `public/geo/`, sin dependencia externa). No se bloquea el sprint por una ficha.
- **Rechazos:** cada RECHAZADO de Ego o fallo de Morty abre ticket nuevo (T11, T12…) en `tickets/` con el listado `archivo:línea`, asignado a Bob con contexto limpio.

## Secuencia 17–23 dic (una pantalla)

- **mié 17** — Arthur cierra T00 (repo arriba). Randall trabaja T01. Skipper cierra T02 (hoy).
- **jue 18** — Bob: T03 (datos) → Ego revisa T03.
- **vie 19** — Bob: T04 (mapa) → Ego revisa T04.
- **sáb 20** — Bob: T05 (progreso) → Ego revisa T05.
- **dom 21** — Bob: T06 (contenido/SEO) → Ego revisa T06.
- **lun 22** — Bob: T07 (PWA/Capacitor) → Ego revisa T07. Morty arranca T08.
- **mar 23** — Morty termina T08 + correcciones (tickets de rechazo si salen). Arthur: T10 (build final, export servido, Lighthouse, INFORME_FINAL.md). Skipper: resumen del sprint a Duvan.

## Fuera de esta semana (ya apuntado)

- Builds nativos Android en esta PC (requiere JDK + Android SDK, con OK de Duvan), iOS en Mac de Duvan, carga de más puntos, más guías, analytics, cuenta/sync (fase 2). Detalle: `spec/PENDIENTES.md`.

## ACTUALIZACIÓN 17-dic noche (Arthur) — el sprint se ejecutó el mismo día

Duvan autorizó el 17-dic "organiza y asigna todas las tareas y desarrolla todo e itera continuamente". resultados reales de la jornada:

| Ticket | Estado real | Evidencia |
|---|---|---|
| T00 | cerrado | `pnpm build` → `out/` (14 rutas), `scripts/servir.mjs` :3100 |
| T01 | entregado (Randall) | `fichas/REFERENCIAS.md`, `FUENTES_MAPA.md`, `HALLAZGOS_DATOS.md`; veredicto: mapa base gtadb/Open GTA 6 Map (CC BY 4.0) |
| T02 | cerrado (Skipper) | `spec/SPEC_V1.md` revisada, `TABLERO.md`, `PENDIENTES.md` |
| T03–T05, T07 | implementados por Arthur (Bob pasó a contenido) | `public/datos/*` (9.305 puntos, 51 categorías), `src/lib/{progreso,buscar,datos,esquema}.ts`, `src/components/MapaInterno.tsx`, `public/{sw.js,manifest.webmanifest}`, `capacitor.config.ts`, `android/` sincronizado |
| T06 | contenido entregado por Bob (MDX) + render de Arthur | `content/guias/*.mdx` (3), `content/historia/*.mdx` (2); se quitó la sección "## Fuentes" duplicada del cuerpo |
| T08 | en curso (Morty) | `evidencia/T08/*.png` + `INFORME.md` |
| T09 | en curso (Ego) | `verificacion/T09.md` |
| T10 | en curso (Arthur) | `INFORME_FINAL.md`, `evidencia/lighthouse/*` |

Decisiones tomadas sobre la marcha (documentadas en `docs/DECISIONES_IMPLEMENTACION.md`): mapa con Leaflet+canvas+clusters e imagen base única (no MapLibre), CSS propio (no Tailwind), datos completos de Open GTA 6 Map (CC BY 4.0) en vez de semilla de 30, `next-mdx-remote/rsc` en lugar de @next/mdx. La spec la custodia Skipper; Duvan decide si firma estos desvíos.
