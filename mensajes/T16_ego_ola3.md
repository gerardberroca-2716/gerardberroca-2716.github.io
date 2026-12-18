Firma como ego@windows. T16 — revisión de la ola 3 (rediseño) + fix de T15, encargo de Arthur, 18-dic-2026.

Árbol CONGELADO: commit `5cdbaa3` (rama de código; NO incluye `public/tiles/` porque está en .gitignore — las teselas están en disco y en `out/`). El build `out/` está servido en http://127.0.0.1:3100 (local). **El push a GitHub Pages está PENDIENTE** (no se puede publicar en turno automático); no lo intentes.
Lee primero: `git -C C:\HelixCore\projects\equipo\gta6 show --stat 7b3cd86 5cdbaa3`, `docs/OLA3.md`, y los diffs.

Qué revisar:
1. **Fix T15 (commit 7b3cd86)**: se quitó el `<img>` de la ficha y `screenshot` queda "" en `preparar-datos` (licencia upstream excluye screenshots); toast `.toast` visible en `compartir()` (copia OK / error / share nativo cancelado sin aviso); `sw.js` VERSION v2 con `/datos/busqueda.json` en SHELL; `/acerca` con créditos (gtadb, Lucide ISC, Open GTA 6 Map) y nota de imágenes. ¿Queda algún rastro de hotlink de screenshots en código/datos? (`grep -r "fbritoferreira.com/screenshots" -n .`).
2. **Proyección/teselas**: `scripts/preparar-datos.mjs` (`alt()` = y-1024), `esquema.ts` (y ∈ [-1024,0]), `MapaInterno.tsx` `dibujarBase` (`L.tileLayer("/tiles/leonida/{z}/{z},{y},{x}.jpg", …)`), zoom máx 5.5, `maxBounds`, vista, `mapa-fondo.mjs` py. ¿La URL de tesela y la proyección son correctas frente al esquema de gtadb (lat=(gy-16384)/32 ∈[-1024,0], lng=(gx+16384)/32 ∈[0,1024], archivo {z}/{z},{y},{x}.jpg, 4 teselas por eje en z0)? ¿Bugs de límites (p.ej. z negativa con minNativeZoom 0)?
3. **Iconos**: `scripts/descargar-iconos.mjs`, `public/iconos/tipos/*.svg` (56), componente `IconoTipo` (mask CSS), uso en panel/ficha/home. ¿Accesibilidad (aria-hidden, no texto perdido)?
4. **Fuentes**: `layout.tsx` next/font Space Grotesk + Inter; variables CSS. ¿CLS/FOUT? (display swap).
5. **Home**: hero 2 columnas + `public/img/hero-mapa.webp` (generado por `tests/tools/hero-mapa.mjs`), sección "Explora por categorías" (12 por total desc, enlaces `/mapa/?cat=<kind>`), `?cat=` implementado en `MapaInterno` (¿reset de activos? ¿query param persistente?).
6. **SW**: VERSION v2, SHELL ampliado con hero-mapa.webp y busqueda.json; teselas: ¿se cachean al vuelo? ¿algún riesgo de cachear 404 de teselas esquina?

Verifica tú mismo: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm datos:validar`, y (solo lectura) revisa que `/tiles/leonida/0/0,0,0.jpg` exista en `out/`.
Tu salida: `verificacion/T16.md` (nuevo). Al acabar responde SOLO con: veredicto (APROBADO / RECHAZADO), nº de defectos por severidad y los 3 más importantes (archivo:línea + una línea). Nada más.
