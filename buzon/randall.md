<!-- 20261217-225041 turno de randall (665.6s, HTTP 200) -->

Rutas (líneas):
C:\HelixCore\projects\equipo\gta6\fichas\REFERENCIAS.md (208)
C:\HelixCore\projects\equipo\gta6\fichas\FUENTES_MAPA.md (75)
C:\HelixCore\projects\equipo\gta6\fichas\HALLAZGOS_DATOS.md (84)

Hallazgos clave:
1. gta6map.io: Next.js + OpenLayers; teselas propias derivadas de gtadb.org (CC BY 4.0) en tile.gta6map.io/day-20261119/{z}/{x}/{y}.jpg; 103 categorías y 5.570 marcadores; el progreso ("Mark as found") se guarda en localStorage sin cuenta y el login (Google o email) es opcional, solo para sincronizar y para reportar/sugerir/subir capturas; sus ToS prohíben copiar sus datos y el acceso automatizado.
2. IGN: el mapa es MapGenie embebido (mapType mapgenie, gameId 353, mapId 1100); teselas tiles.mapgenie.io day-v2/night-v3 {z}/{y}/{x}.jpg (pedido directo da 403) y datos por GraphQL en mollusk.apis.ign.com/graphql; 165 overlays, 149 con contador, suma 4.256 marcadores; el progreso exige cuenta ("Create a free account or Log in", My Notes/My Markers/My Checklists); su robots prohíbe scraping y datasets.
3. Fandom: MediaWiki 1.43.12 con texto CC BY-SA 3.0; mapa interactivo Map:GTA VI Places of Interest (94 categorías, 3.508 marcadores, 5 regiones) y sus teselas también son de gtadb.org CC BY 4.0; leer es libre y editar exige cuenta; guardar progreso sin login no se pudo verificar (navegador falló, marcado SUPUESTO); su robots.txt dio 403.
4. Mapa base recomendado: gtadb.org (github.com/rolux/gtadb.org), datos y teselas CC BY 4.0, código MIT, teselas GTA VI en maps/tiles/6/day/{0..6}/{x},{y}.jpg y landmarks 6.878 entradas; plan B GeoJSON propio en public/geo/; descartados IGN/MapGenie, teselas de gta6map.io, forks y OSM/OpenFreeMap/MapTiler/CARTO/Esri (mundo real o con API key).
5. Semillas: 17 puntos públicos con URL de fuente (Vice City, Leonida Keys, Port Gellhorn, Grassrivers, Mount Kalaga, Ambrosia, condados, Key Lento, Hamlet Correctional, Starlet Motel, Brian's Boat Works, aeropuerto y comisaría de Vice City, Delights), todos verificado:false y sin coordenada; las tres referencias coinciden en categorías de robos/bancos, cajeros, tiendas/comida, coleccionables (cartas, flamingos, meteoritos), saltos/actividades, vehículos y zonas.

randall@windows · bitácora añadida en tickets/T01.md (estado: para-revisar)
