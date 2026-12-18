<!-- 20261218-000606 turno de ego (255.6s, HTTP 200) -->

VEREDICTO FINAL: **APROBADO** (informe actualizado: `C:/HelixCore/projects/equipo/gta6/verificacion/T09.md`).

Defectos abiertos: 0 BLOQUEANTE, 0 MAYOR; quedan 1 MENOR (5 warnings lint de refs en cleanup, `MapaInterno.tsx:490-494`) y 2 NIT (comentario `fondo.png` en `MapaInterno.tsx:922`; sin `aria-activedescendant` en el combobox). F1–F6 esperan firma de Duvan.

Confirmación 1–14:
1. E2E — CERRADO: 3 corridas de Arthur 10/10 + mi corrida 10/10 (20.5 s, exit 0).
2. F1 (fuente por punto) — ANOTADO: `spec/PENDIENTES.md:30`.
3. F2 (coords no WGS84) — ANOTADO: `spec/PENDIENTES.md:31`.
4. SW — CERRADO: rama `/_next/` red-primero (`sw.js:91-95`), `/offline/` en shell y fallback, fondo.webp + etiquetas.json en shell.
5. Modal — CERRADO: foco inicial, Escape, trampa Tab, devolución de foco (`MapaInterno.tsx:500-531`) + refs modal.
6. Activar todas — CERRADO Y MEDIDO: Promise.all + una sincronización, `visiblesRef`, chunks con chip; mi medición: escritorio 209 ms, móvil 204 ms.
7. `?p=` inválido — CERRADO: aviso `role="status"` y limpia la URL (`:314-320, 677-681`).
8. Migración — CERRADO: `migrate` en `progreso.ts:136`.
9. Teclado buscador — CERRADO: combobox/listbox/option, ↑/↓/Enter/Escape (`:609-671`).
10. Vista — CERRADO: sale de `etiquetas.json` (`preparar-datos.mjs:129`) y se usa (`:450`).
11. `/offline/` + iconos 192/512/apple — CERRADO.
12. Tests leen `indice.json` (`KINDS_CON_DATOS/TOTAL`) con `expect.poll` — CERRADO.
13. maplibre/idb fuera, refs muertas fuera, `validar-datos.ts` limpio, `servir.mjs` con separador — CERRADO.
14. pageerror Morty — CERRADO: cleanup con `clearLayers` + `map.remove()` diferido; lo probé con script propio: 3 navegaciones `/mapa/?p=clothing-001 → /guias/` con 0 pageerror y 0 console.error.
