# Evidencia: `out/` cambió mientras se probaba (T08, Morty, 17-dic-2026)

El servidor de :3100 sirve `out/` directamente. `out/` fue recompilado varias veces durante la ventana de QA.
No recompilé nada (solo `node scripts/servir.mjs` ya estaba arriba; no lo toqué).

| Hora local | Qué pasó | Comprobación |
|---|---|---|
| 23:26 | `out/` servido al recibir el encargo (build "previo") | `out/geo/base.json` existía |
| 23:30:55 | **Rebuild**. `MapaInterno.tsx` (23:30:27) dibuja `fondo.png` + etiquetas, pero sigue haciendo `fetch("/geo/base.json")` en el arranque; `public/geo/` ya no tiene `base.json` | smoke: `HTTP 404 /geo/base.json`, consola `Failed to load resource: 404`, `.kind-fila` nunca llegó a 50 (timeout 60 s). El mapa no cargaba |
| 23:35:12-31 | **Rebuild**. `MapaInterno.tsx` (23:35:12) pasa a pedir `/geo/etiquetas.json` + `/geo/fondo.png`; `out/geo/` = `fondo.png` + `etiquetas.json` | smoke OK: 51 categorías, clusters, ficha de atm-001 |
| 23:36-23:45 | **Corrida de QA de este informe** (script `qa-t08.mjs`) | sha256 de `out/mapa/index.html`+`index.html`+`sw.js`+nombres de chunks al empezar: `ba74a5996bb4`; al terminar: `477a8bb7224e` (distinto) |
| 23:45:16-27 | **Rebuild**. `out/geo/` = `fondo.webp` + `etiquetas.json` (ya no hay `fondo.png`) | `curl /geo/fondo.png` → 404; `curl /geo/etiquetas.json` → 200 |

Consecuencia: el veredicto de este informe vale para el build servido entre 23:35:30 y la primera recompilación posterior
(visible en las capturas de `evidencia/T08/`), no para el `out/` que quede al final del día.
Recomendación: que quien recompile avise y se repita la corrida (`node evidencia/T08/qa-t08.mjs`, ~9 min) sobre un `out/` quieto.
