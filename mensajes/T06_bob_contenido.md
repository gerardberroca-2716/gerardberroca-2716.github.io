Firma como bob@windows. Encargo de Arthur (coordinador GTAll6, autorizado por Duvan el 17-dic-2026).

Contexto: proyecto C:\HelixCore\projects\equipo\gta6\ (lee EQUIPO.md y spec/SPEC_V1.md §5 y §9).
Tarea: ESCRIBIR SOLO CONTENIDO (archivos MDX). No toques código, ni package.json, ni configs, ni data/. Tu ticket es T06 en tickets/T06.md (anexa tu bitácora ahí al terminar, estado: para-revisar).

Crea estos 5 archivos nuevos (carpetas incluidas):
1. content/guias/primeros-pasos-en-leonida.mdx
2. content/guias/como-ganar-dinero-en-gta-6.mdx
3. content/guias/coleccionables-y-el-100-por-ciento.mdx
4. content/historia/leonida-y-vice-city.mdx
5. content/historia/jason-lucia-y-la-trama.mdx

Formato obligatorio (frontmatter YAML + cuerpo Markdown, sin imports ni JSX):
---
titulo: "Título en español"
resumen: "1-2 frases (para la tarjeta y el SEO)"
fecha: "2026-12-17"
actualizado: "2026-12-17"
spoilers: false            # true solo en jason-lucia-y-la-trama.mdx
destacada: true            # true en 1 o 2 guías
fuentes:
  - titulo: "Nombre de la fuente"
    url: "https://..."
---

Reglas de contenido (duras):
- Español neutro LatAm, claro, directo. 500–900 palabras por pieza. Usa ## y ###, listas y tablas cuando aporten. No inventes datos: todo dato concreto (fechas, cifras, plataformas, misiones) o va con su fuente en `fuentes:` o se escribe explícitamente "Por confirmar".
- Datos que SÍ puedes usar con su fuente: GTA VI salió el 19-nov-2026 en PS5 y Xbox Series X|S (Rockstar: https://www.rockstargames.com/VI/out-now ; Take-Two: https://ir.take2games.com/node/32696/ ); PC sin anunciar a la fecha (https://www.justlikegames.com/gta-6/ ); Leónida y Vice City; protagonistas Jason Duval y Lucía Caminos; el mapa comunitario abierto de referencia con ~9.300 puntos (Open GTA 6 Map, CC BY 4.0, https://gta6.fbritoferreira.com/ ). Si necesitas más datos, búscalos con web_search y cita la URL en fuentes; lo que no puedas respaldar, no lo afirmes.
- NO copiar texto de terceros (ni de IGN, ni de fandom, ni de gta6map.io, ni del propio Open GTA 6 Map): redacta original. Lo de Open GTA 6 Map se cita como fuente de datos.
- Las guías prometen métodos generales (cómo encarar el 100 %, por dónde empezar a explorar, cómo ahorrar/invertir en el juego) sin inventar mecánicas concretas no confirmadas.
- En jason-lucia-y-la-trama.mdx pon spoilers: true, y en el cuerpo empieza con "> Aviso: esta pieza habla de la trama." (no narres detalles de trama que no puedas citar; escribe sobre lo que sí está confirmado públicamente: protagonistas, ciudad, enfoque de la historia, estructura de capítulos si lo citas).

Al terminar: añade tu línea en la Bitácora de tickets/T06.md y responde SOLO con: lista de los 5 archivos con su cantidad de líneas y palabras, y las fuentes usadas. Nada más.
