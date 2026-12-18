# PENDIENTES — fuera de v1 (GTAll6)

> Lo que NO entra en el sprint 1 (17–23 dic). Nada de esto bloquea v1. Skipper lo mantiene (T02); si algo se cae del plan durante el sprint, se anota aquí, no se borra (regla de `EQUIPO.md`).

| P | Pendiente | Descripción | Cuándo |
|---|-----------|-------------|--------|
| P1 | Cuenta opcional + sync (fase 2) | Supabase free (auth email/Google), tabla `user_progress` con RLS, auth anónimo → vinculación. Al crear cuenta se MIGRA el progreso de invitado (regla dura §2 de la spec). | Sprint 2+ |
| P2 | Más puntos de datos (meta 60 → 100+) | v1 cierra con mínimo 30 con fuente; crecer por PR/archivo con `verificado` y `fuente` siempre. | Continuo |
| P3 | Build Android nativo | JDK + Android Studio/SDK en esta PC (con OK de Duvan); `cap add android`, APK firmable en debug. | Sprint 2 |
| P4 | Build iOS | Necesita Mac + Xcode (o CI macOS). El proyecto y config de CI quedan listos en T07; el IPA se compila allá. | Cuando haya Mac/CI |
| P5 | Segundo idioma (en) | v1 es solo español (diferencial del producto). El texto de la UI se deja sin hardcodear para traducir después. | Post-v1 |
| P6 | Contribuciones abiertas | Guía de contribución, plantilla de PR para añadir puntos con fuente, revisión de datos por pares. | Post-v1 |
| P7 | IndexedDB para progreso | Solo si el volumen de datos/notas crece más allá de lo cómodo para localStorage (cuota ~5 MB). v1 usa localStorage (decisión §3/§7 de la spec). | Si hace falta |
| P8 | Publicar dominio propio | Nombre y dominio: decisión pendiente de Duvan (PLAN_MAESTRO §7.1). Mientras, subdominio en Pages/Vercel. | Tras OK de Duvan |
| P9 | Analytics sin cookies | Medición de tráfico respetuosa (umami/Cloudflare Web Analytics free). | Post-v1 |
| P10 | Comentarios / comunidad | Requiere backend o servicio externo; va ligado a P1. | Fase 2+ |
| P11 | Mapa offline completo | v1 cachea shell + datos del mapa con red-primero; tiles base offline completos es costoso. | Si hay demanda |
| P12 | Verificación en partida | Confirmar puntos `verificado:true` jugando GTA VI (requiere consola/juego; decisión pendiente en PLAN_MAESTRO §7.2). | Cuando sea posible |

## Descartes conscientes (no harán falta nunca o no valen el costo)

- SSR/ISR/edge functions: descartado para v1 (y para v1.x): el sitio es estático (`output: "export"`) por Capacitor y offline. Si algún día hace falta contenido dinámico, se evalúa de nuevo, no antes.
- Copiar datasets/textos de IGN, gta6map.io o fandom: prohibido por regla dura y legal.
- Servicios pagos de mapas o backend: fuera (regla de dinero cero del equipo).
