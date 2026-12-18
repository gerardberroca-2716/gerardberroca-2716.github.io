<!-- 20261218-002945 turno de ego (333.0s, HTTP 200) -->

Veredicto: **RECHAZADO** (informe en `verificacion/T15.md`; commit `755969e`).

Defectos: **1 BLOQUEANTE, 2 MENOR, 2 NIT.**

Los 3 más importantes:
1. `scripts/preparar-datos.mjs:29` + `src/components/MapaInterno.tsx:727` — BLOQUEANTE: la ficha carga capturas in-game del juego que el LICENSE del upstream excluye expresamente de CC BY 4.0 ("in-game screenshots … are not licensed here"), contra la regla dura §2 de la spec y sin registro en PENDIENTES (el mensaje del commit las llama "CC BY 4.0": afirmación falsa).
2. `src/app/acerca/page.tsx` / `SiteFooter.tsx` — MENOR: si las capturas quedan, falta el crédito del titular en la página de créditos y el footer.
3. `src/components/MapaInterno.tsx:588` — MENOR: `compartir` falla en silencio (portapapeles denegado o share cancelado sin feedback al usuario).

Lo demás de la ola 2 (tupla 11 + `reales` 1.019, zod, aria-activedescendant, BotonInstalar, CSS, tests dinámicos, 3 piezas de Bob) cumple lo encargado y pasó mis corridas: lint 0, typecheck limpio, unit 15/15, E2E 10/10, `datos:validar` ok (52 tipos con datos, 10.324).
