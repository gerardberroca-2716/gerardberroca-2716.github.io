# Apps nativas (Android e iOS) con Capacitor

GTAll6 es un sitio **100 % estático** (`next build` con `output: "export"` → carpeta `out/`). Capacitor empaqueta esa misma carpeta en un proyecto nativo; no hay que reescribir la app.

## Requisitos

| Plataforma | Qué hace falta | En qué máquina |
|---|---|---|
| Android | Node 20+ (ya está), JDK 21 y Android Studio (Android SDK) | PC DUVAN (Windows) — **pendiente de instalar con OK de Duvan** |
| iOS | macOS + Xcode 16+ | Mac de Duvan (o un runner macOS pagado) — **no se puede compilar en Windows** |

## Comandos (ya configurados en `package.json` y `capacitor.config.ts`)

```bash
pnpm build            # genera out/
pnpm cap:add:android  # crea la carpeta android/ (solo la primera vez)
pnpm cap:sync         # copia out/ al proyecto nativo tras cada build
pnpm cap:open:android # abre Android Studio
```

Para iOS: `pnpm cap:add:ios` (solo en Mac), `pnpm cap:sync`, `pnpm cap:open:ios` y compilar/archivar desde Xcode.

`appId`: `com.helixcore.gtall6` · `appName`: `GTAll6` · `webDir`: `out`

## Qué NO está hecho todavía (honesto)

- No se ha generado `android/` ni `ios/` en esta máquina: faltan JDK + Android SDK (Android) y no hay Mac (iOS).
- No hay APK ni IPA firmados.
- Las rutas de datos son absolutas (`/datos/...`, `/geo/...`): Capacitor sirve `out/` en `http://localhost`, así que funcionan; queda probar en dispositivo real cuando exista el build.
- El service worker (PWA) no se usa dentro de Capacitor (no hace falta: los archivos van empaquetados).

## Checklist al instalar Android

1. Instalar JDK 21 (Temurin) y Android Studio con SDK 35+ (con OK de Duvan; no se tocan drivers ni energía).
2. `pnpm cap:add:android`
3. `pnpm build && pnpm cap:sync`
4. `pnpm cap:open:android` → Gradle sync → Run en emulador/dispositivo.
5. Para publicar: generar keystore y build `release` firmado (lo decide Duvan).
