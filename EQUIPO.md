# EQUIPO Y PROTOCOLO DE COORDINACIÓN — proyecto GTAll6

> Coordinación: Arthur (operador de la PC). Aprobado por Duvan el 17-dic-2026 ("organiza y asigna todas las tareas y desarrolla todo e itera").

## Cómo recibe y responde cada agente
- **Sesión de trabajo por perfil** en el gateway local (multiplexado en `100.81.156.127:8642`): sesión `gta6-<perfil>`.
  Arthur abre turnos con `tools/enviar.py <perfil> <archivo.md>` (usa `POST /p/<perfil>/api/sessions/gta6-<perfil>/chat`).
  La respuesta final del agente se guarda en `tools/respuestas/<perfil>-<timestamp>.json` y en `buzon/<perfil>.md` (último mensaje del agente).
- **El trabajo vive en archivos** (`C:\HelixCore\projects\equipo\gta6\`), no en el chat: quien recibe un ticket escribe sus entregables en las rutas indicadas y actualiza su libreta.
- Nota de Arthur (17-dic): para que el espejo `/p/<perfil>` responda se añadió `API_SERVER_KEY` al `.env` de cada perfil de agente (backup previo `.env.bak-20261217-*`). Sin esa clave el espejo responde 401 (fail-closed del gateway). No se imprimió ni copió la clave a informes.

## Roles
- **Arthur** — operador/coordinador de la PC: entorno, repo, integración, build, verificación; despacha y recoge turnos de cada agente. T00, T10.
- **Skipper** — jefe de producto/spec: revisa y cierra `spec/SPEC_V1.md`, valida que cada ticket tenga criterios verificables, vigila alcance. T02.
- **Randall** — REA: análisis de referencias (ficha por sitio: MAPA / CONTRATOS / LIMITES / EVIDENCIA) y fuentes/licencias del mapa base. T01.
- **Bob** — constructor: implementa tickets (T03–T07) en la carpeta del repo, con tests. Un ticket por turno, sin tocar archivos de otro ticket abierto.
- **Ego** — revisor solo-lectura: abre archivo:línea, verifica spec y calidad; veredicto APROBADO / RECHAZADO en `verificacion/T0x.md`. T09.
- **Morty** — QA real: levanta la app (`pnpm dev` en :3100), recorre flujos con Playwright/agent-browser a 375×812 y escritorio; capturas en `evidencia/T08/`. T08.

## Estados de ticket (libreta)
`asignado` → `en-curso` → `para-revisar` → (Ego) `APROBADO`/`RECHAZADO` → `para-probar` → (Morty) `probado` → `cerrado`.
Cada ticket vive en `tickets/T0X.md` (sección **Bitácora** al final, se añade línea con fecha + autor + resultado).

## Reglas
- Sin secretos en informes, código o datos. No tocar `C:\Users\Duvan` ni `johan`.
- Sin inferencia masiva ni servicios pagos. Sin instalaciones que requieran administrador sin OK de Duvan.
- Sin promesas sin evidencia: quien afirma algo pega la salida real (comando + resultado) o la referencia `archivo:línea`.
- Nada de datos, textos, imágenes o mapas copiados de IGN / gta6map.io / fandom; se citan fuentes públicas.
- Req de alcance: si algo se cae del plan, se anota en `spec/PENDIENTES.md` (no se borra).
