Firma como ego@windows. T15 (ola 2) — revisión de código, encargo de Arthur, 18-dic-2026 00:25.

Árbol CONGELADO: commit `755969e` (sin cambios durante tu turno; `out/` es el de ese commit; servidor 3100 sirviendo `out/`; también está publicado en https://gerardberroca-2716.github.io/ ).
Lee primero: `git -C C:\HelixCore\projects\equipo\gta6 show --stat 755969e` y `git show 755969e` (diff completo) y `EQUIPO.md`.

Cambios de la ola 2 a revisar (solo esto + regresiones en lo tocado):
1. `scripts/preparar-datos.mjs`: tupla Punto ahora 11 campos: `[id,x,y,nombre,tipo,desc,area,confianza,edicion,screenshot(url|""),fuentes[]]`. Añade `places.json` (1.019) como pseudo-categoría `reales` (grupo "Places", color #ffc857, icono 🏨) en `puntos/reales.json`, `busqueda.json` e `indice.json` (total 10.324). `screenshot` = `https://gta6.fbritoferreira.com/<ruta>`; `fuentes` = `source_urls` filtradas a https.
2. `src/lib/tipos.ts` y `src/lib/esquema.ts` (zod) actualizados al tupla de 11.
3. `src/components/MapaInterno.tsx`: ficha con imagen (`<img loading="lazy" decoding="async" width=640 height=360>` en `<figure class="ficha-imagen-caja">`), botón "Compartir enlace" (navigator.share / clipboard), enlaces de fuente por punto si `punto[10]` existe, `aria-activedescendant` + `id` en opciones del combobox, `Intl.NumberFormat("es-ES", { useGrouping: "always" })` (D5 rest: 9.305), cleanup con locales (`marcadoresLocal`, etc.) para quitar los warnings.
4. `src/components/BotonInstalar.tsx` + `src/app/page.tsx` (beforeinstallprompt; botón oculto si no hay oferta).
5. `src/app/globals.css`: `.ficha-imagen-caja`/`.ficha-imagen`.
6. `tests/e2e/contenido.spec.ts` y `mapa.spec.ts`: conteos dinámicos (indice.json y content/), helper `abrirPanel` en móvil.
7. Contenido nuevo de Bob (3 piezas, 18-dic): `content/guias/trofeos-y-logros.mdx`, `content/guias/zonas-de-leonida.mdx`, `content/historia/leonida-en-el-mundo-real.mdx` — revisa frontmatter, fuentes, que no haya autolinks ni "## Fuentes" y que no afirmen cosas sin fuente.

Verifica tú mismo: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e` (1 corrida basta), `pnpm datos:validar`. Solo lectura; tu salida es `verificacion/T15.md` (nuevo) con: cumple/algo mal hecho, defectos numerados con archivo:línea y severidad, y VEREDICTO (APROBADO / RECHAZADO).
Al acabar responde SOLO con: veredicto, nº de defectos por severidad, y los 3 más importantes (archivo:línea + una línea). Nada más.
