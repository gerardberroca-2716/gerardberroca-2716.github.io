# Plan maestro — Web GTA 6 (mapa interactivo + guías + historia)

> Autor: Arthur (perfil `arthur`, PC DUVAN) · 2026-12-17 · Estado: PROPUESTA, pendiente de OK de Duvan.
> Carpeta del proyecto: `C:\HelixCore\projects\equipo\gta6\`

## 1. Contexto verificado hoy (17-dic-2026)

- **GTA VI ya salió**: 19-nov-2026 en PS5 y Xbox Series X|S; Rockstar no ha anunciado PC (fuentes: rockstargames.com/VI/out-now, nota de Take-Two del 19-nov-2026). Es un sitio **post-lanzamiento**: el pico de tráfico de "guías + mapa" ya está corriendo.
- **Referencias revisadas en vivo** (17-dic, navegador local):
  - `gta6map.io`: Next.js (51 scripts), mapa propio (sin Leaflet/MapLibre global), categorías con contadores (ATMs 348, Cajas fuertes 163, Eventos aleatorios 145, Saltos 130…), 12 idiomas, **"Sign in" + "Found 0" + Favorites** → el progreso depende de la cuenta.
  - `ign.com/maps/gta-6/leonida`: **Leaflet** + canvas, pestañas "My Notes / My Markers / My Checklists", **"Create a free account / Log in"**, contadores Complete 0 / Incomplete 4,256.
  - `gta.fandom.com/wiki/Grand_Theft_Auto_VI`: wiki (no cargó en el chequeo rápido; se confirma con Randall).
- **Equipo**: sala Bot Mode `equipo-codigo` ("Equipo de código (Arthur)") activa con randall, bob, ego, morty, skipper (5 locales, gateway multiplexado en un PID, última ronda 28-nov). No hay CLI para escribir en la sala: el mensaje inicial se pega en la UI de Bot Mode.
- **Entorno**: Node v24.19.0 (gerar) y pnpm 12.15 disponibles; git 2.56.1.

## 2. Tesis del producto (dónde ganamos)

No vamos a ganarles a IGN en volumen de puntos (4.256) ni a gta6map.io en datos. Ganamos en:
1. **Mapa que nunca se bloquea**: sin registro ves todo, filtras, buscas y marcas progreso. La cuenta es opcional y solo para sincronizar entre dispositivos / notas.
2. **Hecho primero en español** (ellos son inglés; gta6map.io traduce automático). Mercado LatAm + España desatendido.
3. **Guías e historia originales**, bien estructuradas para SEO (no wiki volcada).
4. **Webapp instalable** (PWA) + misma base para **Capacitor** (Android/iOS).

## 3. Regla dura de UX (la queja común que Duvan señaló)

- Sin login: mapa, búsqueda, filtros, guías, marcado de puntos, favoritos, notas → todo funciona.
- Progreso guardado en el dispositivo (IndexedDB + export/import JSON).
- "Crear cuenta para sincronizar" es una invitación discreta, nunca un muro. Al crear cuenta se **migra** el progreso de invitado.
- Criterio de aceptación: con storage limpio y sin red de datos de cuenta, un usuario recorre, marca 3 puntos, recarga y conserva todo.

## 4. Arquitectura propuesta

- **Web**: Next.js (App Router) + React + TypeScript. Contenido en MDX (`/guias`, `/historia`). SEO: sitemap, JSON-LD, ISR/SSR para contenido.
- **Mapa**: MapLibre GL JS (vector/raster) con clustering y GeoJSON por categoría (carga diferida). Fallback evaluado vs Leaflet.
- **Datos**: `data/*.json` validado con zod: `id, categoria, nombre, coords, descripcion, fuente, verificado(true/false), updated_at`. Sin datos robados de IGN/gta6map.io: semilla propia citando fuentes públicas; lo no verificado se marca.
- **Estado/progreso**: Zustand + `idb`; schema versionado; export/import.
- **Cuenta (opcional, fase 2)**: Supabase (auth email/Google + tabla `user_progress` con RLS). Auth anónimo → vinculación.
- **PWA**: manifest + service worker (app shell + última categoría vista). Instalable Android (TWA/Bubblewrap si hace falta) e iOS (Añadir a pantalla de inicio).
- **Nativas**: proyecto **Capacitor** sobre el `output: export` de Next (un solo código). Android compilable en esta PC cuando se instale JDK + Android SDK (sprint 2, con autorización). **iOS necesita Mac + Xcode**: se deja el proyecto y la config de CI lista; el IPA se compila en la Mac de Duvan o en CI macOS.
- **Deploy**: Cloudflare Pages o Vercel (free), dominio por definir.
- **Legal**: fan site con aviso (no afiliado a Rockstar/Take-Two), sin logos/capturas/arte del juego; textos y mapa propios; atribución de tiles; respetar límites de las fuentes.

## 5. Reparto del equipo (roles reales)

- **Skipper** — jefe: convierte esta meta en spec corta + tickets con dependencias; asigna; integra; resumen diario. No programa, no revisa, no prueba.
- **Randall** — REA: fichas de las 3 referencias (MAPA / CONTRATOS / LIMITES / EVIDENCIA); modelo de datos de categorías del mapa y qué contratos/UX tienen; límite: nada de scrapeo masivo ni copiar su base.
- **Bob** — constructor: un ticket a la vez, rama `equipo/<ticket>`, test primero, salida real de tests.
- **Ego** — revisor: solo lectura, veredicto APROBADO / RECHAZADO con archivo:línea.
- **Morty** — probador real: 375×812 y escritorio con agent-browser, capturas en `evidencia/<ticket>/`.
- **Arthur** (yo) — operador de la PC: repo y entorno, dev server, verificación de builds, evidencia; no escribo el producto.

## 6. Tickets sprint 1 (17–23 dic) — borrador para que Skipper lo afine

| # | Ticket | Quién | Depende de | Aceptación |
|---|--------|-------|-----------|------------|
| T0 | Repo + entorno: `gta6/` con Next+TS+MapLibre+pnpm, `pnpm dev` responde | Arthur | — | URL local 200 + versión de paquetes |
| T1 | Fichas de referencias (fandom, gta6map.io, IGN): mapa técnico, UX, categorías, login wall, límites | Randall | — | 4 entregables por referencia con citas |
| T2 | Spec v1: categorías iniciales, modelo de datos, criterios de aceptación, i18n es | Skipper | T1 (parcial) | spec en `spec/SPEC_V1.md` |
| T3 | App base: shell, mapa MapLibre, datos GeoJSON, filtros por categoría, búsqueda, ficha de punto | Bob | T0, T2 | funciona sin login; test de filtros |
| T4 | Progreso local: encontrado, favorito, nota + export/import JSON; persiste al recargar | Bob | T3 | criterio de la sección 3 |
| T5 | Cuenta opcional + sync + migración invitado→cuenta | Bob | T4 | mapa íntegro sin sesión; sync probado |
| T6 | Guías e historia en MDX + sitemap/SEO | Bob | T2 | 5 piezas publicadas con metadatos |
| T7 | PWA instalable + proyecto Capacitor (scripts android/ios, CI config) | Bob | T3 | Lighthouse PWA ✓; `cap sync` ok |
| T8 | Pruebas reales de todos los flujos (móvil + escritorio) con capturas | Morty | T3–T7 | evidencia por ticket, 0 bloqueos |
| T9 | Revisión de cada ticket antes de probar | Ego | cada uno | veredicto por ticket |

**Semana 2 (24–31 dic)**: carga de puntos verificados, más guías, builds nativos (Android local; iOS en Mac), analytics, iteración con comentarios.

## 7. Decisiones que necesito de Duvan

1. **Nombre y dominio** de la web (y si compramos dominio ya o probamos con subdominio).
2. **¿Tenemos GTA VI en PS5/Xbox para verificar puntos en partida?** Si no, los puntos van con `fuente` citada y `verificado:false` hasta que alguien los confirme.
3. **Cuenta/sync**: ¿aceptamos Supabase free (email+Google) o lo dejamos solo local en la v1?
4. **Arranque**: publicar el texto de `ENCARGO_ARRANQUE.md` en la sala Bot Mode (o decirme que lo deje listo para pegar).
5. **Horizonte**: ¿"esta semana" es hasta el 23-dic y seguimos la del 24–31?

## 8. Riesgos

- **Datos**: GTA VI es enorme y solo PS5/Xbox; sin partida propia la verificaci´on depende de fuentes → marcar siempre `verificado` y `fuente`.
- **Copyright**: nada de arte/logos/capturas del juego; revisar cada pieza con el aviso legal.
- **iOS**: sin Mac no hay build IPA aquí; se prepara y compila allá.
- **Tiles**: si usamos tiles de terceros, respetar atribución y cuotas; plan B: tiles propios/estáticos.
- **Saturación**: el nicho ya tiene gigantes; nuestro diferencial es español + sin login y velocidad de iteración.
