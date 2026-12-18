<!-- 20261218-011948 turno de ego (846.2s, HTTP 200) -->

Veredicto: **APROBADO** (informe en `verificacion/T16.md`; commit `5cdbaa3`).

Defectos: **0 BLOQUEANTE, 0 MAYOR, 5 MENOR, 4 NIT.**

Los 3 más importantes:
1. `scripts/mapa-fondo.mjs:126` — MENOR: `py=(y+1024)*S` pone el sur arriba; el respaldo `fondo.webp` se ve invertido verticalmente durante la carga de teselas y en offline (verificado por píxel: la costa sur está en la parte alta de la imagen; lo correcto es `py=-y*S`).
2. `public/sw.js` del commit (v2) — MENOR: cachea respuestas no-ok, así que los 404 de teselas esquina (z0 x=3) quedan en caché hasta bump; el delta sin commit ya lo corrige (`guardar()` con `res.ok`, v3) pero falta commit + recompilar `out/`.
3. `src/components/MapaInterno.tsx:1004` del commit — MENOR: el `bounds` del tileLayer incluye la columna x=3 vacía (404 evitables); corregido en el delta (`[0,768]`), sin commit ni build.

Notas clave: proyección/URL de teselas verificadas correctas contra el código de gtadb (fila 0 = norte, sin flip; rangos y ficheros de disco coinciden); fix T15 completo (0 rastros de hotlink, `/acerca` con créditos y nota de imágenes). La congelación se rompió a las 01:13 (delta sin commit de sw.js/globals/MapaInterno + evidencia de Morty): lo aprobado vale para el commit; antes de publicar hay que commitear el delta, recompilar y re-corrida ligera de E2E.
