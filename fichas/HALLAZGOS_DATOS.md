# HALLAZGOS_DATOS — categorías de las referencias y puntos semilla (T01)

> Autor: Randall · 2026-12-17 · Ticket T01 · Estado: para-revisar.
> Solo lista y ejemplos (sin volcar datasets). Nada copiado de las referencias como dataset; cada semilla lleva URL de fuente. Coordenadas: no se inventan; todas las semillas quedan `verificado:false` hasta probar en partida (ver `SPEC_V1.md:17`).

## 1) Categorías que usan las referencias (resumen, no volcado)

### gta6map.io — 103 categorías con contador, 5.570 marcadores
Fuente: barra lateral de la home (`class="leonida-count"`), parseada con Python; lista completa en `$TMPDIR/t01/g6_home.html`.
- **Coleccionables y objetos:** Meteorites 303, Yellow loot boxes 478, Scoop containers 251, Under the bridges 202, Stunt jumps 130, Safes 163, Gold Doubloons 103, Ahol street art 112, Cocaine Flamingos 125, Kenton's treasures 41, Underwater discoveries 33, Luxury watches 35, Mad magazines/libros 27, Unique playlists 7, WAiNK landmarks/sculptures/curiosities (31/23/35), etc.
- **Cartas coleccionables (por serie):** NINE1NINE 36, Jack of Hearts 36, Delights 18, Vice City Flamingos/Narcos/Manatees 24 c/u, Vice City Club de Fútbol 30, Liberty City Swingers/Penetrators/Wrath 24 c/u, Los Santos Corkers/Panic/Pounders 24 c/u, Backyard Wrestling 12, America's Next Top Hooker 24, The Legends of Ratface 36, Right Wing 36, ED Comics 36.
- **Robos/finanzas:** ATMs 348, Payday loans 7, Banks 14, Big banks 8, Illegal operations 40, Kitty Litter labs 20, Fences 14.
- **Tiendas y servicios:** Bars 157, Street food 163, Cafes & takeout 105, Convenience stores 72, Gas stations 57, Bus stops 287, Car washes 6, Electric chargers 126, Gyms 11, Tattoo parlors 11, Hair & beauty 18, Electronics 18, Liquor stores 14, Fast food 34, etc.
- **Actividades/saltos/vehículos:** Races 53, Stunt jumps 130, BASE jumps 25, Knife flights 40, Under the bridges 202, Drone races 42, Arcade machines 31, Basketball hoops 100, Pool tables 17, Golf 5, Shooting ranges 15, Standout vehicles 267, Pay 'n' Sprays 19, Vehicle mod shops 14, Unique weapons 115, Airports & airfields 10, Helipads 56.
- **Animales/otros:** Unique animals 9, Rare animals 40, Other animals 6; Easter eggs 88; Random events 145; Safehouses 5; Garages 21.

### IGN (MapGenie) — 165 tipos/overlays en 3 secciones, 149 con contador, total 4.256
Fuente: `__NEXT_DATA__.props.pageProps.page.map` de la página (ver `REFERENCIAS.md` §2).
- **Secciones:** `Locations` (slug 8), `Collections` (slug 6), `Activities` (slug 7).
- **Top contadores:** Meteorite 304, Bus Stop 287, ATM 223, Under the Bridge 202, Stunt Jump 130, ATM (Towable) 127, Electric Charger 126, Cocaine Flamingo 125, Bar 122, Street Food 119, Basketball Hoop 100, Gold Doubloon 99, Unique Weapon Variant 98, Cafes & Takeout 89, Convenience Store 72, Magazine/Book/Comic 60, Gas Station 57, Kenton's Treasure 45, Top Fun Drones 42, Safe 40, Knife Flight 40, Jack of Hearts 36, Nine1Nine 36, Right Wing: America's Hero 36, Ed Universe 36.
- **Tipo padre:** `Points of Interest` (slug 27128) con hijos (ATM, Gym 9, Club 5, Ammu-Nation 24…); `Robberies` con Bank 14, Big Bank 8, Payday Loans 7, Jewelry stores 10/10, Pawn Shop 15, etc.

### Fandom — mapa interactivo `Map:GTA VI Places of Interest`: 94 categorías, 3.508 marcadores, 5 regiones
Fuente: JSON del content model `interactivemap` (ver `REFERENCIAS.md` §3).
- **Grupos (nº de categorías):** Style 14, Vehicles 13, Robberies 10, Racing 9, Exploration 8, Criminals 8, Food and Drink 6, Activities 4, Sports 4, Stunts 4, Points of Interest 3, WAiNK Locations 3, Collectible Cards 3, Temp 2, Hidden Finds 1, Public Transportation 1, sin grupo 1.
- **Progreso por categoría (etiqueta):** `Gym` → "Membership Purchased"; `Bank`/`Big Bank`/`Payday Loans`/joyerías/`Pawn Shop` → "Robbed"; `ATM (Towable)` → "Towed".
- **Regiones:** 5 (los nombres de condado del JSON: Vice-Dale, Leonard, Lummox, Kelly y Leonida Keys).

### Propuesta mínima para v1 (encaja con `SPEC_V1.md:65-69`)
Categorías (id sugerido / grupo): `robos-bancos` (Robos), `cajeros` (Servicios), `tiendas-servicios` (Comercio), `coleccionables` (Coleccionables: cartas, flamingos, meteoritos, cajas…), `actividades-saltos` (Actividades: carreras, saltos, deportes), `vehiculos` (Vehículos), `animales` (Fauna), `zonas`/`landmarks` (Lugares). Mínimo 6 categorías y 3 zonas que pide el spec: propongo `Vice City`, `Leonida Keys`, `Leonida rural (Grassrivers / Port Gellhorn / Mount Kalaga)`.

## 2) Puntos semilla verificables públicamente (17)

> Criterio: hecho público en fuente citada, con enlace. Sin coordenada exacta verificada (no hay captura propia del juego); coordenada = pendiente. Fuentes: artículo `https://gta.fandom.com/wiki/Grand_Theft_Auto_VI` (texto CC BY-SA 3.0, solo citamos hechos) leído vía API/extracción el 17-dic-2026 (líneas del extracto en `C:\Users\gerar\AppData\Local\hermes\profiles\randall\cache\web\gta.fandom.com-c9ba304787.md`), y la portada oficial `https://www.rockstargames.com/VI` (HTTP 200).

| # | Punto (nombre) | Tipo/zona | Fuente (URL) | Evidencia / línea | Coord |
|---|---|---|---|---|---|
| 1 | Vice City | Ciudad · Vice-Dale County | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI · https://www.rockstargames.com/VI | extracto líneas 101 y 264 ("state of Leonida, home to … streets of Vice City"; "Vice-Dale County, home to Vice City") | pendiente |
| 2 | Leonida Keys | Región | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | líneas 186 y 264 | pendiente |
| 3 | Port Gellhorn (Kelly County) | Ciudad · Kelly County | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | líneas 206 y 264 | pendiente |
| 4 | Grassrivers / Grassrivers Visitor Center | Zona rural | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | líneas 204 y 264 | pendiente |
| 5 | Mount Kalaga National Park | Parque | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | línea 264 | pendiente |
| 6 | Ambrosia | Localidad | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | línea 264 | pendiente |
| 7 | Vice-Dale County | Condado | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | líneas 52 y 264 | n/a (zona) |
| 8 | Kelly County | Condado | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | líneas 53 y 206 | n/a (zona) |
| 9 | Leonard County | Condado | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | línea 54 | n/a (zona) |
| 10 | Mariana County | Condado | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | línea 55 | n/a (zona) |
| 11 | Key Lento (casa de Jason y Lucia) | Localidad · Keys | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | línea 202 | pendiente |
| 12 | Hamlet Correctional | Prisión | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | línea 202 | pendiente |
| 13 | Starlet Motel | Motel | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | línea 210 | pendiente |
| 14 | Brian's Boat Works & Marina | Marina · Leonida Keys | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | línea 186 | pendiente |
| 15 | Vice City International Airport | Aeropuerto | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | línea 224 | pendiente |
| 16 | Vice City Police Department | Comisaría | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | línea 242 | pendiente |
| 17 | Delights (tienda atracada en Kelly County) | Comercio/atraco | https://gta.fandom.com/wiki/Grand_Theft_Auto_VI | línea 212 | pendiente |

- **Categorías de ejemplo confirmadas por las tres referencias** (para añadir más semillas cuando alguien verifique en partida): ATMs, bancos/robos, tiendas y comida, saltos/under the bridge, coleccionables (cartas, flamingos, meteoritos), actividades (carreras, gimnasios, canchas), vehículos/garajes, aeropuertos/helipuertos. Sus recuentos están en §1; **no** se copian.
- **Cómo llenar coordenadas más adelante (sin scrapear):** (a) verificación en partida (captura + posición), (b) datos de gtadb.org `map/data/6/landmarks.json` (CC BY 4.0, con atribución; 6.878 entradas; es dataset comunitario, no de IGN/gta6map.io) o (c) GeoJSON propio en `public/geo/`. Para v1 mínimo 60 puntos de `SPEC_V1.md:69` requiere trabajo de campo/atribución; estas 17 son el arranque documentado y cada una debe llevar `fuente` y `verificado:false` hasta confirmarse.

## Evidencia (comandos)

```
# Categorías gta6map.io (home HTML, contadores):
python3 - <<'PY'
import re,html
h=open('g6_home.html',encoding='utf-8',errors='ignore').read()
lbl=re.findall(r'class="min-w-0 flex-1 text-left[^"]*">([^<]+)</span><span class="leonida-count[^"]*">(\d+)</span>',h)
seen=[];[seen.append((html.unescape(n),c)) for n,c in lbl if (html.unescape(n),c) not in seen]
print(len(seen), sum(int(c) for _,c in seen))   # -> 103 5570
PY
# Categorías/contadores IGN (__NEXT_DATA__):
python3 - <<'PY'
import re,json
h=open('ign_map.html',encoding='utf-8',errors='ignore').read()
mp=json.loads(re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>',h,re.S).group(1))['props']['pageProps']['page']['map']
print(mp['sections']); o=[x for x in mp['overlays'] if x.get('markerCount')]
print(len(mp['overlays']),len(o),sum(x['markerCount'] for x in o))  # -> 165 149 4256
PY
# Categorías Fandom (JSON del mapa vía API MediaWiki, ver REFERENCIAS.md §3.5):
python3 -c "import json;d=json.load(open('fandom_map.json',encoding='utf-8'));j=json.loads(list(d['query']['pages'].values())[0]['revisions'][0]['slots']['main']['*']);print(len(j['categories']),len(j['markers']),len(j['regions']))"  # -> 94 3508 5
# Líneas de semillas en el extracto de Fandom (caché de web_extract):
grep -noiE '(Vice City|Leonida Keys|Port Gellhorn|Grassrivers|Mount Kalaga|Ambrosia|Key Lento|Hamlet Correctional|Starlet Motel|Brian.s Boat Works|Vice City International Airport|Vice City Police Department|Delights|Vice-Dale|Kelly County|Leonard County|Mariana County)' "$LOCALAPPDATA/hermes/profiles/randall/cache/web/gta.fandom.com-c9ba304787.md" | head -40
# Rockstar portada oficial: 200
curl -sS -L -m 25 -A "$UA" -o /dev/null -w "%{http_code}\n" https://www.rockstargames.com/VI   # 200
```
