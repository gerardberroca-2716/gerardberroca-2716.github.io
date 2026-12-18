# FUENTES_MAPA — candidatos de mapa base para Leonida (T01)

> Autor: Randall · 2026-12-17 · Ticket T01 · Estado: para-revisar.
> Objetivo: cumplir `SPEC_V1.md:32-34` (§4): preferencia 1 = dataset/teselas comunitarias con licencia abierta y atribución; preferencia 2 = GeoJSON propio en `public/geo/`; **nunca** hotlink de IGN/gta6map.io. Cada afirmación lleva URL y salida/evidencia; lo no verificado va `SUPUESTO`.

## Veredicto corto

- **Plan A (v1): RECOMENDADO = gtadb.org** (`https://github.com/rolux/gtadb.org`), teselas `maps/tiles/6/day` + opcionalmente datos `map/data/6/landmarks.json`, **CC BY 4.0 (datos y teselas)** con código **MIT**, atribución obligatoria: *"GTA VI Map Tiles (CC BY 4.0) — https://map.gtadb.org"* / *"GTA VI Landmarks Data (CC BY 4.0) — https://map.gtadb.org"*. Se copia un subconjunto (solo lo que el visor muestra) desde el repo por `git`/sparse-checkout, nunca pidiendo en vivo a gtadb.org.
- **Plan B (fallback sin terceros): RECOMENDADO como respaldo = GeoJSON propio** de Leonida en `public/geo/` (silueta + agua + rótulos de zonas, hechos por nosotros con fuentes públicas citadas), tal como pide `SPEC_V1.md:34`. El mapa debe verse bien con teselas de gtadb y sin ellas.
- **DESCARTADOS** para el mapa base de v1: teselas de gta6map.io, IGN/MapGenie, Fandom, forks del dataset, OSM/OpenFreeMap/MapTiler/CARTO/Esri (no cubren Leonida o no cumplen licencia/sin-API-key) y el póster oficial de Rockstar.

## Tabla comparativa

| # | Candidato | URL | Licencia exacta | ¿Cubre Leonida/GTA 6? | Consumo | Veredicto |
|---|---|---|---|---|---|---|
| 1 | **gtadb.org (repo `rolux/gtadb.org`)** | https://github.com/rolux/gtadb.org · https://map.gtadb.org | Código **MIT**; datos, fotos y teselas **CC BY 4.0** (`LICENSE-DATA`) | **Sí** (GTA VI): `maps/tiles/6/day/{0..6}/*.jpg` y `map/data/6/landmarks.json` | copiar por git/sparse-checkout al build (`public/tiles/…`, `public/geo/…`) y servir desde nuestro dominio; atribución visible | **RECOMENDADO (plan A)** |
| 2 | Teselas de gta6map.io | https://tile.gta6map.io/day-20261119/{z}/{x}/{y}.jpg | Derivadas de gtadb **CC BY 4.0** según su página `/credit`, pero sus ToS prohíben usar su servicio/datos (incluido `tile.gta6map.io`) sin permiso y prohíben bots | Sí | hotlink NO (ToS + punto único de fallo) | **DESCARTADO** (usar gtadb directo, que es el mismo origen) |
| 3 | IGN / MapGenie | https://www.ign.com/maps/gta-6/leonida · https://tiles.mapgenie.io/... | Propietaria (MapGenie/IGN/Ziff Davis); robots de IGN prohíbe scraping; tesela directa 403 | Sí (4.256 marcadores) | imposible hotlink (403) y prohibido | **DESCARTADO** |
| 4 | Mapa interactivo de Fandom | https://gta.fandom.com/wiki/Special:Maps · página `Map:GTA VI Places of Interest` | Teselas: **gtadb CC BY 4.0** (lo dice su JSON); texto/artículo **CC BY-SA 3.0**; marcadores bajo ToS de Fandom | Sí (94 cat., 3.508 marcadores) | usar solo como referencia; si se reutilizara texto, CC BY-SA obliga a compartir igual | **DESCARTADO** como base (redundante: sus teselas son gtadb); útil para datos con atribución, mejor no |
| 5 | Fork `NoManPlay/gta6-map` | https://github.com/NoManPlay/gta6-map | Derivado de gtadb: teselas y datos **CC BY 4.0**; código del fork sin licencia clara (`SUPUESTO`) | Sí (dice 4.306 landmarks, Z0–Z6) | copiar de nuevo = mismo contenido que gtadb, más viejo | **DESCARTADO** (redundante y desactualizado) |
| 6 | OpenStreetMap (teselas `tile.openstreetmap.org`) | https://operations.osmfoundation.org/policies/tiles/ | Datos **ODbL**; teselas con política de uso (User-Agent, sin descargas masivas/offline, sin prefetch) | **No**: es geografía real (Miami/Florida), no el estado ficticio de Leonida | no aplica como mapa del juego | **DESCARTADO** como mapa base (útil solo como referencia real de qué se inspiró) |
| 7 | OpenFreeMap | https://openfreemap.org/ | Código MIT; datos de OSM (ODbL/OpenMapTiles); instancia pública gratis, sin API key; atribución obligatoria | **No**: mundo real | vector/raster tiles globales; no hay Leonida | **DESCARTADO** para el mapa del juego (útil si algún día se hace vista "lugar real") |
| 8 | MapTiler / CARTO / Esri (basemaps) | https://www.maptiler.com/ · https://carto.com/ · https://www.esri.com/ | Propietarias; free tier con cuenta/API key y atribución; términos propios | **No** (mundo real) | requieren API key/cuenta, contradicen `SPEC_V1.md:25` ("sin API key") | **DESCARTADO** |
| 9 | Póster oficial de Leonida (Rockstar) | https://www.rockstargames.com/VI | © Rockstar/Take-Two, todos los derechos reservados | Sí, pero es imagen promocional | no reusable (arte/logos de Rockstar prohibidos por `SPEC_V1.md:18`) | **DESCARTADO** |
| 10 | **GeoJSON propio de Leonida** (`public/geo/`) | a crear por Bob | Propia del proyecto (datos de hechos públicos con fuentes citadas) | Sí, esquemático (silueta, agua, rótulos de zonas) | `MapLibre` fuente GeoJSON local; cacheable por el service worker | **RECOMENDADO (plan B / base siempre presente)** |

## Detalle del RECOMENDADO: gtadb.org

**Qué es:** "Grand Theft Auto Database", proyecto comunitario de mapas de GTA; repo `rolux/gtadb.org` (por `rolux`), antes/fork `rpScripts/gtadb.org` (fork, último push 30-oct-2026). Repo principal: `pushed_at 2026-12-17T21:06:45Z`.

**Licencias exactas (archivos del repo):**
- `LICENSE`: **MIT** (código). Texto: "MIT License / Copyright (C) 2025-2026 GTADB.ORG".
- `LICENSE-DATA`: **Creative Commons Attribution 4.0 International (CC BY 4.0)**; *"Unless otherwise noted, all data and image files in this repository (e.g. map/data/*/landmarks.json, map/photos/**.jpg, map/tiles/**.jpg, etc.) are licensed under CC BY 4.0."* Atribución preferida: `"GTA VI Landmarks Data (CC BY 4.0) — https://map.gtadb.org"`, `"GTA VI Map Tiles (CC BY 4.0) — https://map.gtadb.org"`. Requiere crédito, enlace a la licencia e indicar si se cambió (p. ej. "subset/renamed for web").
- `readme.md`: *"You are welcome to use the landmark data, photos or map tiles for your own purposes. Please do not fetch live data or media from gtadb.org – simply `git pull` for updates. Alternatively, try `git sparse-checkout set map/data/6 map/photos/6 maps/tiles/6`."*

**Cobertura y formato (GTA VI):**
- Teselas: `maps/tiles/6/day/` con subcarpetas de zoom `0` a `6`; archivos `maps/tiles/6/day/{z}/{x},{y}.jpg` (p. ej. `maps/tiles/6/day/0/0,0,0.jpg` 1.652 bytes; `maps/tiles/6/day/6/6,100,100.jpg` 2.708 bytes). Ojo: el nombre del archivo es `x,y.jpg` (coma), no `x/y.jpg`; MapLibre admite plantilla `.../{z}/{x},{y}.jpg` o renombrar en el build. También hay `maps/tiles/6/day` y otras variantes de teselas en `maps/tiles/6/` (p. ej. `yanis,18`, `dupzor,51`, etc.) y zooms `4` (elevation/original) y `5` (hybrid/radar/roadmap/satellite/terrain): son mapas comunitarios de juegos anteriores o variantes; para GTA VI usar la variante `day` de `6` (`SUPUESTO`: `day` es la recomendada también por gta6map.io y Fandom, ambos la usan).
- Datos de landmarks (opcional): `map/data/6/landmarks.json` = **1.176.158 bytes**, **6.878 entradas** (clave → `[nombre, [x,y], [px?,…], dirección real, [lon,lat], [px?], [tags], id, [timestamps]]`; comprobado con `python3 -c "json.load"`). Si se usa, es un dataset de ~1,2 MB (lazy/opt-in) y va con atribución CC BY 4.0; **no** es necesario para el plan A mínimo (teselas + puntos propios de `data/puntos.json`).
- **Tamaño total del repo:** la API de GitHub da `size: 5.096.728` KB (~4,9 GB) → **no clonar completo**; usar sparse-checkout del subconjunto (z0–z6 `day` suele ser MBs; `SUPUESTO` el peso exacto del subárbol, no lo descargué). Hacer el checkout en un paso de build/script (p. ej. `scripts/bajar-mapa.sh`) y versionar solo lo necesario, o descargar a `public/tiles` fuera de git con instrucciones en README.
- **Atribución a mostrar en el mapa:** `Mapa: gtadb.org y colaboradores (CC BY 4.0) — https://map.gtadb.org` con enlace a la licencia; si se modifica (subset, renombrado) indicarlo (p. ej. "subconjunto z0–z6").

**Cómo se consume en MapLibre (SPEC §3/§4):**
1. Copiar `maps/tiles/6/day/{0..6}` a `public/tiles/leonida/{z}/{x},{y}.jpg`.
2. Fuente raster con `tiles: ["/tiles/leonida/{z}/{x},{y}.jpg"]`, `tileSize: 256` (verificar tamaño real; `SUPUESTO` 256 px: el mundo es 16384 px a z? — comprobar al integrar), `maxzoom: 6`, `bounds`/`minzoom` acordes.
3. Puntos propios en `public/geo/puntos.geojson` + GeoJSON de silueta/agua/rótulos (`public/geo/`), capa de respaldo si fallan las teselas (plan B).
4. Cachear teselas en el service worker (son estáticas, mismo origen) y **no** depender de red de terceros en runtime.

**Riesgos/notas:**
- `day` es una reconstrucción comunitaria previa al lanzamiento (así lo dice `/credit` de gta6map.io: "community reconstruction drawn before release, so some details may differ from the game"); aceptable como fondo de mapa, no como verdad de puntos.
- El repo sigue cambiando (`pushed_at` hoy); fijar un commit (pin) al copiar para builds reproducibles.
- No llamar a `gtadb.org` en vivo (lo pide su readme): copiar del repo.

## Revisión del "community GTA 6 mapping project" que cita gta6map.io

- gta6map.io dice en su meta description: *"…built on the community GTA 6 mapping project"* (`<meta name="description">`, home). Su página `/credit` lo identifica explícitamente: *"Map tiles: GTA VI Map Tiles by **gtadb.org** and contributors, licensed under **CC BY 4.0**… published in the gtadb.org repository."*
- Ese proyecto **sí es abierto**: repo público `https://github.com/rolux/gtadb.org`, datos/teselas CC BY 4.0, código MIT (verificado en `LICENSE` y `LICENSE-DATA`), repo activo (push 17-dic-2026).
- Fandom también atribuye sus teselas a gtadb.org CC BY 4.0 (campo `description` de `Map:GTA VI Places of Interest`, ver `REFERENCIAS.md` §3). O sea: las tres referencias comparten la misma base de teselas comunitaria; para nosotros la fuente limpia es gtadb directamente.

## Evidencia (comandos)

```
UA="randall-research/1.0"
curl -sS -m 25 -H "User-Agent: $UA" https://api.github.com/repos/rolux/gtadb.org \
  | jq '{full_name,license:.license.spdx_id,default_branch,size,pushed_at}'   # MIT, size 5096728 KB, pushed 2026-12-17T21:06:45Z
curl -sS -m 25 -H "User-Agent: $UA" https://api.github.com/repos/rpScripts/gtadb.org | jq '{full_name,fork,pushed_at}'  # fork:true
curl -sS -m 25 -H "User-Agent: $UA" https://raw.githubusercontent.com/rolux/gtadb.org/main/LICENSE       # MIT
curl -sS -m 25 -H "User-Agent: $UA" https://raw.githubusercontent.com/rolux/gtadb.org/main/LICENSE-DATA  # CC BY 4.0
curl -sS -m 25 -H "User-Agent: $UA" https://raw.githubusercontent.com/rolux/gtadb.org/main/readme.md     # git sparse-checkout set map/data/6 map/photos/6 maps/tiles/6
curl -sS -m 25 -H "User-Agent: $UA" https://api.github.com/repos/rolux/gtadb.org/contents/maps/tiles/6   # day, yanis..., etc.
curl -sS -m 25 -H "User-Agent: $UA" https://api.github.com/repos/rolux/gtadb.org/contents/maps/tiles/6/day  # dirs 0..6
curl -sS -m 25 -H "User-Agent: $UA" https://api.github.com/repos/rolux/gtadb.org/contents/maps/tiles/6/day/6 | jq -r '.[0]|"\(.name) \(.size)"' # 6,100,100.jpg 2708
curl -sS -m 25 -H "User-Agent: $UA" https://raw.githubusercontent.com/rolux/gtadb.org/main/map/data/6/landmarks.json -o l6.json && wc -c l6.json  # 1176158; len(dict)=6878
curl -sS -m 25 -A "$UA" https://gta6map.io/credit | grep -o 'GTA VI Map Tiles by gtadb[^<]*'   # atribución de gta6map.io
# Fandom: JSON del mapa (API MediaWiki, ver REFERENCIAS.md §3.5) menciona "gtadb.org ... CC BY 4.0"
```
