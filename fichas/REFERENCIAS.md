# REFERENCIAS — fichas técnicas de los 3 sitios del mapa (T01)

> Autor: Randall · 2026-12-17 (hora local -06:00) · Ticket T01 · Estado: para-revisar.
> Método: lectura puntual (1 página HTML + ~10 chunks JS estáticos + API pública de MediaWiki). Sin scrapeo masivo, sin descargar datasets ni imágenes de las referencias. Salidas crudas de los comandos en `$TMPDIR/t01/` (`%LOCALAPPDATA%\hermes\profiles\randall\cache\scratch\t01\`, temporal). Lo que no se pudo comprobar va marcado `SUPUESTO`.

## Resumen ejecutivo (para Bob / Skipper)

| Sitio | Stack / visor | Teselas | Datos de mapa | Progreso sin cuenta | Login |
|---|---|---|---|---|---|
| gta6map.io | Next.js + OpenLayers | propias, derivadas de gtadb.org (CC BY 4.0) | 103 categorías, 5.570 marcadores (contadores en HTML) | Sí (localStorage) | Opcional; solo para sincronizar entre dispositivos y para reportar/sugerir/subir capturas |
| ign.com/maps/gta-6/leonida | Next.js + backend MapGenie | `tiles.mapgenie.io` (MapGenie, propietario) | 165 tipos/overlays, 149 con contador, suma 4.256 | No: "Start tracking progress — Create a free account or Log in." | Obligatorio para progreso (My Notes / My Markers / My Checklists) |
| gta.fandom.com (GTA Wiki) | MediaWiki 1.43.12 + Interactive Maps | derivadas de gtadb.org (CC BY 4.0), según su propio JSON | 94 categorías, 3.508 marcadores en `Map:GTA VI Places of Interest` | No verificado en navegador (herramienta browser falló) — `SUPUESTO`: guardar progreso requiere cuenta Fandom | Opcional para leer; obligatorio para editar (el grupo `*` no tiene `edit`) |

No se copia nada de estos sitios al repo: solo ubicaciones, formatos y límites citados.

---

## 1) gta6map.io

### 1.1 MAPA

- **Tipo de sitio / framework:** Next.js con Turbopack (chunks `/_next/static/chunks/turbopack-*.js` y 10+ chunks propios); HTML inicial de la home = **698.368 bytes** (`curl -sSL https://gta6map.io/` → `http=200 size=698368`). Título: `GTA 6 Interactive Map: Collectibles, Missions & Shops`.
- **Visor de mapa:** **OpenLayers (BSD 2-Clause)**. Fuente: página `/credit` → `"The map viewer is built with OpenLayers (BSD 2-Clause)."` (`curl https://gta6map.io/credit`, 49.435 bytes).
- **Teselas base:** URL propia `https://tile.gta6map.io/day-20261119/{z}/{x}/{y}.jpg` (plantilla literal en `g6_0pifpb0uwy0wm.js`). Comprobación puntual: `curl -I https://tile.gta6map.io/day-20261119/0/0/0.jpg` → `HTTP/1.1 200 OK`, `Content-Type: image/jpeg`, `Content-Length: 1652`, `Last-Modified: Fri, 20 Nov 2026 05:34:35 GMT`.
- **Origen/licencia de las teselas (según su propia página /credit):** *"GTA VI Map Tiles by gtadb.org and contributors, licensed under CC BY 4.0. The base map is the 'day' tile set (an in-game style map without icons or labels), published in the gtadb.org repository. Changes from the original ('day' tile set, November 19, 2026): the images are unchanged; the tiles have only been moved into a different folder layout."*
- **Límites geográficos del mapa (en su JS):** `{west:-12032,east:5120,south:-10112,north:12032}` y `16384` como tamaño de mundo (`g6_0pifpb0uwy0wm.js`).
- **Imagen de vista previa del mapa en el HTML:** `/map/map1-preview.jpg` (2200×2996, citada en la home).
- **Datos de mapa servidos al navegador:** el HTML de la home ya trae la barra lateral con **103 categorías con contador**, suma **5.570** marcadores (parseo de `class="leonida-count"` en el HTML; ver EVIDENCIA). Ejemplos: ATMs 348, Yellow loot boxes 478, Under the bridges 202, Safes 163, Bars 157, Random events 145, Stunt jumps 130, Bus stops 287, Meteorites 303, Scoop containers 251. (Lista completa: no se vuelca; categorías propuestas en `HALLAZGOS_DATOS.md`.)
- **Idiomas:** 13 `hreflang` en el HTML: `de, en, es, fr, it, ja, ko, pl, pt, ru, zh-CN, zh-TW, x-default` (12 idiomas + x-default).
- **Endpoints propios detectados en chunks estáticos** (sin llamarlos): ver 1.2.
- **Tamaño de datos:** no se descargó el dataset. El HTML de la home (698 KB) ya incluye contadores; los marcadores completos no se piden por API pública en la primera carga (`SUPUESTO`: se cargan con las teselas/datos embebidos o al abrir el mapa; no verificado en navegador).

### 1.2 CONTRATOS (endpoints observados en chunks; NO se invocaron)

> Los endpoints requieren sesión o son de escritura; no se hicieron peticiones a `/api/*` (regla: sin scrapeo, sin tocar cuentas). Por eso no hay ejemplo de respuesta real de la API: `NO PROBADO`.

| Endpoint (en `g6_0pifpb0uwy0wm.js`) | Uso inferido por el código | Evidencia (fragmento del chunk) |
|---|---|---|
| `/api/auth` (base por defecto) | Autenticación (gestor tipo Better Auth) | `function x(e,t="/api/auth"){...}` |
| `GET /api/marker?found=all`, `DELETE /api/marker?found=all` | Leer/limpiar marcas de "encontrado" del usuario | `fetch("/api/marker?found=all",{method:"DELETE"})` |
| `POST /api/marker` body JSON `{found:[...]}` | Sincronizar encontrados | `fetch("/api/marker",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({found:[...]})})` |
| `/api/marker/custom` | Marcadores personalizados del usuario | aparición literal `/api/marker/custom` |
| `/api/marker/suggest`, `/api/marker/suggest/{id}/image` | Sugerir lugar / subir imagen | `fetch(\`/api/marker/suggest/${encodeURIComponent(e)}/image\`, r, ...)` |
| `/api/marker/report`, `/api/marker/image?id=` | Reportar problema / imagen de reporte | `fetch("/api/marker/report")`, `fetch(\`/api/marker/image?id=...\`)` |
| `/api/notifications?locale=`, `/api/feedback`, `/api/account/delete` | Avisos, feedback, borrar cuenta | literales en el chunk |
| `https://img.gta6map.io/photo/` | Carga de fotos/capturas (requiere cuenta) | literal en el chunk |

Ejemplo real de contrato **de lectura sin API**: la home ya entrega contadores por categoría en HTML (`<span class="leonida-count ...">348</span>` junto a `ATMs: Only`). Formato de datos propio no publicado (`NO PROBADO`).

### 1.3 LIMITES

- **robots.txt:** `User-Agent: *` / `Allow: /` (24 bytes; `curl https://gta6map.io/robots.txt`). A pesar de permitir rastreo, sus ToS prohíben el uso automatizado.
- **Términos de servicio** (actualizados 15-dic-2026; `https://gta6map.io/terms-of-service`): prohíbe sin permiso previo escrito copiar, republicar o redistribuir, total o sustancialmente, *"the map's location data, including marker positions, names, categories, descriptions, images and identifiers; the site's translations, descriptions and other text; screenshots and images we created"*, sea comercial o no. Sección "Automated access": *"You may not use bots, scrapers or other automated tools to collect data from the site, or to rebuild its content in another website, app or dataset."* Sí permite enlazar y citar pasajes cortos con enlace a la página.
- **Material de terceros (según /credit):** teselas base = gtadb.org, **CC BY 4.0** (esas sí se pueden usar con atribución, mejor tomándolas del repo original). Iconos de categoría: Phosphor (MIT), Material Symbols (Apache 2.0), game-icons.net (CC BY 3.0, autores Caro Asercion, Delapouite, John Colburn, Lorc, Skoll), recoloreados. Los iconos con forma de pin *"reproduce the in-game map icons of Grand Theft Auto VI, which belong to Rockstar Games"* → **no usar**.
- **Qué NO se puede copiar de gta6map.io:** posiciones/nombres/descripciones/ids de sus marcadores, textos y traducciones, capturas propias, iconos/pins, ni hotlinkear `tile.gta6map.io` o `img.gta6map.io`.
- **Para nosotros (SPEC_V1.md:32-34):** la fuente recomendada es gtadb.org (ver `FUENTES_MAPA.md`); de gta6map.io solo se usa como referencia comparativa de UX y categorías.

### 1.4 UX de progreso y login

- **Progreso sin cuenta:** FAQ de la home: *"Can I track what I've found? — Yes. Open any location and use 'Mark as found'. Found places can be faded or hidden so you only see what's left. Without an account your progress is stored in this browser; sign in and it follows you to any device."*
- **Almacenamiento local observado (chunks):** claves `leonida-map-found-mode`, `leonida-map-found-mode` (modo fade/hide/only), `leonida-map-custom-markers`, `leonida-map-pending-report` (sessionStorage), y una clave base tipo `leonida-map-*` para encontrados (`localStorage.getItem/setItem` en `g6_*.js`).
- **Login:** botón "Sign in" en cabecera; **opcional**. Métodos (según `/privacy-policy`, actualizada 14-dic-2026): Google o email+contraseña; sesión de hasta **300 días**; contraseña con hash salado, sin email de verificación. Sin cuenta: mapa y marcado funcionan; **con cuenta**: sync entre dispositivos, y para **reportar un problema, sugerir un lugar o subir capturas** el propio sitial indica *"sign-in required"* (FAQ/strings de ayuda del HTML). No hay muro de login para ver el mapa.
- **Extra:** "Only" por categoría, buscador "Search places or categories", fades, paginación por categorías; noticias del juego en la misma home.

### 1.5 EVIDENCIA

```
mkdir -p "$TMPDIR/t01" && cd "$TMPDIR/t01"
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
curl -sSL -m 25 -A "$UA" -o g6_home.html   https://gta6map.io/            # 200, 698368 bytes
curl -sSL -m 25 -A "$UA" -o g6_robots.txt  https://gta6map.io/robots.txt # 200, 24 bytes ("Allow: /")
curl -sSL -m 25 -A "$UA" -o g6_credit.html https://gta6map.io/credit     # 200, 49435 bytes
curl -sSL -m 25 -A "$UA" https://gta6map.io/terms-of-service | grep -o 'map.s location data[^.]*' # cita ToS
curl -sI -m 20 -A "$UA" https://tile.gta6map.io/day-20261119/0/0/0.jpg   # 200, image/jpeg, 1652 bytes
# chunks estáticos descargados (solo para localizar plantillas/endpoints):
#   /_next/static/chunks/{102t5xoabi7_a,0bi-3eytoynrr,37aw15yw90t1c,278w659zoux2a,2b5du7-6wxfqf,3vvdsj2b_mi8z,444hw4_m_b5c1,0pifpb0uwy0wm,0cz1d0mv5g_q7}.js
grep -o 'https://tile.gta6map.io/[^"]*' g6_*.js   # -> https://tile.gta6map.io/day-20261119/{z}/{x}/{y}.jpg
grep -oE '/api/[a-z/-]+' g6_*.js | sort -u       # -> /api/auth, /api/marker, /api/marker/report, ...
# contadores de categorías en la home:
python3 -c "import re;h=open('g6_home.html',encoding='utf-8',errors='ignore').read();p=re.findall(r'leonida-count[^>]*>(\d+)<',h);print(len(p),sum(map(int,p)))"  # -> 103 5570
```
Los archivos crudos quedan en `$TMPDIR/t01/` (temporal); lo citado arriba es reproducible con esos comandos.

---

## 2) ign.com/maps/gta-6/leonida (IGN, mapa servido por MapGenie)

### 2.1 MAPA

- **Framework:** Next.js (páginas y chunks en `https://kraken.ignimgs.com/_next/static/chunks/...`; buildId `FvMCiLr7ur775nXA84_Bl`). HTML de la página = **740.375 bytes**; `__NEXT_DATA__` = **340.256 caracteres**.
- **Visor:** el objeto `map` del `__NEXT_DATA__` trae `mapType: "mapgenie"`, `mapGenieGameId: "353"`, `mapId: "1100"`, `objectSlug: "gta-6"`, `mapSlug: "leonida"`. **No se encontró "leaflet" en el HTML ni en el chunk de la página** (`grep -ci leaflet` = 0); `PLAN_MAESTRO.md:11` reporta que Arthur vio Leaflet en navegador → se atribuye y queda como **`SUPUESTO`/no reproducido** (puede cargarse en un chunk diferido). El visor y los datos son de **MapGenie** embebidos en IGN.
- **Teselas:** `tilesets`:
  - `https://tiles.mapgenie.io/games/grand-theft-auto-6/leonida/day-v2/{z}/{y}/{x}.jpg`
  - `https://tiles.mapgenie.io/games/grand-theft-auto-6/leonida/night-v3/{z}/{y}/{x}.jpg`
  (orden `{z}/{y}/{x}`). `minZoom: 8`, `maxZoom: 17`, `initialZoom: 14`, `tilesMaxZoom: 16`. Pedir una tesela directamente da **403 Forbidden** (`curl -I .../day-v2/0/0/0.jpg` → `HTTP/1.1 403 Forbidden`, Varnish/Fastly) → hay protección de hotlink.
- **Sprite de marcadores:** `https://media.mapgenie.io/v2/assets/prod/games/grand-theft-auto-6/icon-set/build/v234/atlas.png` (campo `markerSpriteUrl`).
- **Datos de mapa en la página:** `sections` = 3: `Locations` (slug 8), `Collections` (6), `Activities` (7). `overlays`/`types` = **165 tipos** (con `markerCount`), de los cuales **149 con contador >0** y suma **4.256 marcadores** (p. ej. Meteorite 304, Bus Stop 287, ATM 223, Under the Bridge 202, Stunt Jump 130, ATM (Towable) 127, Electric Charger 126, Cocaine Flamingo 125, Bar 122, Street Food 119, Basketball Hoop 100). `heatmaps` = 483 entradas. `page/queryParamMarkers` vacío; el `map` no trae la lista de marcadores (`has markers key: False`) → se piden por GraphQL al interactuar.
- **Imagen de vista previa:** `https://media.mapgenie.io/v2/assets/prod/games/grand-theft-auto-6/maps/leonida/v1/preview.webp`.
- **Tamaño de datos:** la página pesa 740 KB (sin marcadores individuales); no se descargó la lista de marcadores (sería scrapeo).

### 2.2 CONTRATOS (observados en estático; NO se invocaron)

- **Endpoint GraphQL del runtime de IGN:** `GRAPH_API_URL = https://mollusk.apis.ign.com/graphql` (campo `runtimeConfig` del `__NEXT_DATA__`).
- **Operaciones GraphQL presentes en el chunk de la página** (`pages/maps/[objectSlug]/[mapSlug]-9600e824026e6cb3.js`):
  - `mapGenieSearch(objectSlug, mapSlug, terms) { markers { typeSlug markerSlug markerName } types { typeSlug typeName } }`
  - `markersMultiple(objectSlug, mapSlug, typeSlugs) { ...mapMarkerFields mapRef ... }`
  - `markersForType` / `markersForPrevType` con campos `lat`, `lng`, `mapRef`, `mapSlug`, `typeSlug`, `createdBy`, `updatedBy`, `wikiPage`
  - `mapSearch(objectSlug, mapSlug, terms) { markers { typeSlug markerSlug markerName } types { typeSlug typeName } }`
- **Ejemplo real de respuesta:** no hay, porque no se llamó al endpoint (`NO PROBADO`; hacerlo sería automatizar contra IGN y su robots lo prohíbe). Ejemplo real de datos de solo lectura que sí se verificó: del `__NEXT_DATA__`, overlay `{"typeSlug":"29021","typeName":"ATM","parentTypeSlug":"27128","markerCount":223,"isParent":false,...}`.
- **Tesela real:** `HEAD https://tiles.mapgenie.io/games/grand-theft-auto-6/leonida/day-v2/0/0/0.jpg` → `403 Forbidden`.

### 2.3 LIMITES

- **robots.txt de ign.com** (`https://www.ign.com/robots.txt`, 14.509 bytes): cabecera explícita: *"Use of any robot, crawler, or other tool to scrape, harvest, extract, or retrieve any content on this website using automated means is prohibited without written permission from Ziff Davis"*, incluyendo "(1) text and data mining…, (2) development or operation of artificial intelligence… databases…, (3) creating data sets containing our content…, y (4) any commercial purposes." Reglas: `Disallow: /apiproxy`, `/search`, `/sign-in`, `/wikis/*/edit`, `/beta`…; `Sitemap: https://www.ign.com/rss/wikis/sitemap-maps`.
- **Términos:** enlace del pie → `https://www.ziffdavis.com/terms-of-use` (la URL `ign.com/terms-of-service` que probé da 404).
- **Capas MapGenie:** teselas, sprites y datos de MapGenie son propietarios y además bloquean hotlink (403). No reutilizar.
- **Qué NO se puede copiar de IGN:** marcadores/posiciones/nombres, teselas, iconos (atlas), listas de categorías con contadores como dataset, texto de guías, capturas. Solo se citan cifras y estructura.

### 2.4 UX de progreso y login

- Texto real en la barra lateral del mapa (HTML): `"Grand Theft Auto 6 Map"`, `"My Notes"`, `"My Markers"`, `"My Checklists"`, `"Start tracking progress"`, y justo debajo: botón **`"Create a free account"`** + `"or"` + **`"Log in."`**.
- Contadores visibles sin sesión: `All Markers` → `Complete 0` / `Incomplete 0` (el HTML no muestra "4,256" como texto; 4.256 es la suma de `markerCount` de los 149 overlays). Con sesión, IGN permite marcar completado y llevar notas/marcadores/checklists propios; **el tracking depende de la cuenta** (hay que crearla o entrar). No hay tracking local anónimo visible en el HTML (`SUPUESTO` que no existe; solo lo verifiqué en el HTML estático).
- Búsqueda por términos vía GraphQL (`mapGenieSearch` / `mapSearch`), categorías por secciones (Locations/Collections/Activities) con toggle show/hide y subcategorías con contador.

### 2.5 EVIDENCIA

```
cd "$TMPDIR/t01"
curl -sSL -m 25 -A "$UA" -o ign_map.html https://www.ign.com/maps/gta-6/leonida      # 200, 740375 bytes
curl -sSL -m 25 -A "$UA" -o ign_robots.txt https://www.ign.com/robots.txt            # 200, 14509 bytes
curl -sSL -m 25 -A "$UA" -o ign_map_chunk.js "https://kraken.ignimgs.com/_next/static/chunks/pages/maps/%5BobjectSlug%5D/%5BmapSlug%5D-9600e824026e6cb3.js"  # 200, 153341 bytes
python3 - <<'PY'   # extrae de __NEXT_DATA__: mapType, ids, tilesets, sections, overlays y suma markerCount
import re,json
h=open('ign_map.html',encoding='utf-8',errors='ignore').read()
d=json.loads(re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>',h,re.S).group(1))
mp=d['props']['pageProps']['page']['map']
print(mp['mapType'],mp['mapGenieGameId'],mp['mapId'],mp['tilesets'],mp['sections'])
print(len(mp['overlays']), sum(o.get('markerCount',0) or 0 for o in mp['overlays']))  # -> 165 4256
PY
head -12 ign_robots.txt            # texto de prohibición de scraping (Ziff Davis)
grep -oE 'href="[^"]*(terms|privacy|legal)[^"]*"' ign_map.html | sort -u   # ziffdavis.com/terms-of-use
curl -sI -m 20 -A "$UA" https://tiles.mapgenie.io/games/grand-theft-auto-6/leonida/day-v2/0/0/0.jpg  # 403 Forbidden
```

---

## 3) gta.fandom.com/wiki/Grand_Theft_Auto_VI (GTA Wiki, plataforma Fandom)

> Nota de acceso: `curl` directo a `/wiki/...` y a `/robots.txt` devuelve **403 de Cloudflare** ("Just a moment...", challenge). La página se leyó con el extractor web (`web_extract`, salida cruda en `C:\Users\gerar\AppData\Local\hermes\profiles\randall\cache\web\gta.fandom.com-c9ba304787.md`) y los datos estructurados con la **API MediaWiki** (`api.php`, que sí responde 200 a curl). La herramienta de navegador local falló (`browser_harness` timeout al conectar al daemon) → no se inspeccionó el mapa interactivo en un navegador real.

### 3.1 MAPA

- **Plataforma:** MediaWiki **1.43.12**, alojada en Fandom (`siteinfo.general.generator`). Página del artículo: `pageid 304386`, `lastrevid 2101035`, `length 98.273` bytes (`api.php?action=query&titles=Grand_Theft_Auto_VI&prop=info&format=json`). Categorías del artículo (API `prop=categories`): `Category:GTA VI`, `Category:Spoilers`, `Category:Pages containing speculation`, `Category:Pages with reference errors`, `Category:Pages with unclear information`, etc.
- **Mapa interactivo:** extensión **Interactive Maps** de Fandom (namespace 2900, `contentmodel: "interactivemap"`). Página: **`Map:GTA VI Places of Interest`** (`pageid 432448`, `length 1.814.291` bytes, `lastrevid 2101044`). Su contenido es un JSON:
  - `mapBounds: [[0,0],[34816,45056]]`, `coordinateOrder: "xy"`, `origin: "bottom-left"`, `useMarkerClustering: true`.
  - **94 categorías**, **3.508 marcadores**, **5 regiones** (`len` tras parsear el JSON).
  - Grupos de categorías (recuento): `Style` 14, `Vehicles` 13, `Robberies` 10, `Racing` 9, `Exploration` 8, `Food and Drink` 6, `Activities` 4, `Sports` 4, `Stunts` 4, `Points of Interest` 3, `WAiNK Locations` 3, `Collectible Cards` 3, `Criminals` 8, `Temp` 2, `Hidden Finds` 1, `Public Transportation` 1, `?` 1.
  - Imágenes del mapa: piezas webp `GTA6 map z4 …webp` y `GTA6 map z6 …webp` (`tiles.levels`, `sourceWidth 34816`, `sourceHeight 45056`).
  - **Progreso declarado en el propio JSON:** varias categorías tienen `progressType: "custom"` y `progressLabel` (p. ej. `Gym` → "Membership Purchased"; `Bank`, `Big Bank`, `Payday Loans`, `Low-End Jewelry Store`… → "Robbed"; `ATM (Towable)` → "Towed").
  - Descripción oficial del mapa en el JSON: *"Explore Fandom's GTA 6 interactive map of the State of Leonida… across Vice-Dale County, Leonard County, Lummox County, Kelly County and the Leonida Keys. Locate ATMs, gyms, clubs, activities, collectible cards, robberies, vehicles, stores and more. Map tiles courtesy of [https://gtadb.org gtadb.org] and all contributors, licensed under CC BY 4.0."* → **también usa las teselas de gtadb.org (CC BY 4.0)**.
- **El artículo** `Grand_Theft_Auto_VI` es texto/wiki (historia, ubicaciones, referencias), no un mapa embebido visible en el extracto; el mapa vive en la página `Map:GTA VI Places of Interest`.
- **Tamaño de datos:** artículo 98 KB; mapa interactivo ~1,8 MB de JSON.

### 3.2 CONTRATOS (MediaWiki API; sí probado)

| Llamada | Respuesta real (recortada) |
|---|---|
| `GET https://gta.fandom.com/api.php?action=query&titles=Grand_Theft_Auto_VI&prop=info&format=json` | `{"batchcomplete":"","query":{"normalized":[{"from":"Grand_Theft_Auto_VI","to":"Grand Theft Auto VI"}],"pages":{"304386":{"pageid":304386,"ns":0,"title":"Grand Theft Auto VI","contentmodel":"wikitext","pagelanguage":"en","touched":"2026-12-18T03:55:43Z","lastrevid":2101035,"length":98273}}}}` |
| `GET .../api.php?action=query&meta=siteinfo&siprop=general\|rightsinfo&format=json` | `generator: "MediaWiki 1.43.12"`; `rightsinfo: {"url":"https://www.fandom.com/licensing","text":"CC-BY-SA"}` |
| `GET .../api.php?action=query&titles=Map:GTA%20VI%20Places%20of%20Interest&prop=revisions&rvprop=content&rvslots=main&format=json` | 200, **2.005.726 bytes**; el wikitext es el JSON del mapa (94 categorías, 3.508 marcadores). |
| `GET .../api.php?action=query&meta=siteinfo&siprop=usergroups&format=json` | grupo `*`: `createaccount,read,…` (**sin `edit`**); grupo `user`: incluye `createpage,editmyusercss,…` |
| `GET .../wiki/Grand_Theft_Auto_VI` y `/wiki/...?action=raw` | **403** Cloudflare vía curl ("Just a moment..."). |
| `GET https://gta.fandom.com/robots.txt` | **403** Cloudflare vía curl y vía `web_extract` (`HTTP 403 from origin`). No se pudo leer su contenido → `NO PROBADO` el contenido de robots; se usa la API (permitida) y no se rastrea el HTML masivamente. |

### 3.3 LIMITES

- **Licencia del texto:** CC BY-SA 3.0 Unported (Fandom licensing: *"Except where otherwise permitted, the text on Fandom communities… is licensed under the Creative Commons Attribution-Share Alike License 3.0"*; `siteinfo.rightsinfo.text = CC-BY-SA`). Reutilizar texto exige atribución + compartir igual; nosotros **no copiamos texto**: solo citamos hechos con enlace y, si se parafrasea, se atribuye.
- **Imágenes/arte del juego en Fandom:** son archivos subidos con sus propias licencias (a menudo *fair use*/copyright de Rockstar) → **no usar**.
- **Términos de Fandom:** `https://www.fandom.com/terms-of-use` (revisión 19-dic-2025); remite a Licensing y a Community Creation and Content Policy. Participar/editar requiere cuenta (el grupo `*` no tiene `edit`).
- **robots.txt:** no accesible desde aquí (403), `NO PROBADO`. Regla operativa: no rastrear; usar `api.php` solo para consultas puntuales.
- **Qué NO se puede copiar:** texto del artículo, el JSON del mapa (marcadores/regiones), imágenes, iconos. Tomar teselas mejor de gtadb.org directamente.

### 3.4 UX de progreso y login

- **Lectura:** abierta sin cuenta; el artículo no muestra muro.
- **Edición:** requiere cuenta iniciada (API: `*` sin `edit`; `user` con permisos de edición). Fandom tiene "Sign in / Register" en la cabecera (no capturado por el extractor; `SUPUESTO` su flujo exacto).
- **Mapa interactivo:** su JSON define progreso por categoría (`progressType: custom`, `progressLabel`). Si ese progreso se guarda para usuarios anónimos o solo con cuenta Fandom **no se pudo verificar en navegador** (browser falló) → **`SUPUESTO`: requiere cuenta Fandom para guardar progreso; sin sesión solo ver/explorar.** Lo que sí es seguro: el propio mapa existe y se puede ver como página `Special:Maps`/namespace `Map:`.
- **Para nuestro producto:** Fandom es referencia de contenido/estructura de categorías y de nombres de lugares; no de UX de progreso local (ellos no ofrecen progreso sin cuenta, o no se confirmó).

### 3.5 EVIDENCIA

```
cd "$TMPDIR/t01"
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
curl -sS -L -m 25 -A "$UA" -o fandom_page.html https://gta.fandom.com/wiki/Grand_Theft_Auto_VI
#   -> http=403 size=5252  (Cloudflare "Just a moment...")
curl -sS -L -m 25 -A "$UA" "https://gta.fandom.com/api.php?action=query&titles=Grand_Theft_Auto_VI&prop=info&format=json"
#   -> 200; pageid 304386, lastrevid 2101035, length 98273
curl -sS -L -m 25 -A "$UA" "https://gta.fandom.com/api.php?action=query&meta=siteinfo&siprop=general%7Crightsinfo&format=json"
#   -> MediaWiki 1.43.12; rightsinfo CC-BY-SA / fandom.com/licensing
curl -sS -L -m 40 -A "$UA" --get --data-urlencode "action=query" \
  --data-urlencode "titles=Map:GTA VI Places of Interest" --data-urlencode "prop=revisions" \
  --data-urlencode "rvprop=content" --data-urlencode "rvslots=main" --data-urlencode "format=json" \
  "https://gta.fandom.com/api.php" -o fandom_map.json   # 200, 2005726 bytes
python3 -c "import json;d=json.load(open('fandom_map.json',encoding='utf-8'));c=list(d['query']['pages'].values())[0]['revisions'][0]['slots']['main']['*'];j=json.loads(c);print(len(j['categories']),len(j['markers']),len(j['regions']))"
#   -> 94 3508 5 ; y description menciona gtadb.org CC BY 4.0
# Texto de la página (vía web_extract): C:\Users\gerar\AppData\Local\hermes\profiles\randall\cache\web\gta.fandom.com-c9ba304787.md
```
