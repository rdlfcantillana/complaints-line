# complaints-line (app Expo)

App móvil/web para ciudadanos: registro e inicio de sesión, creación y seguimiento de quejas, respuestas y avisos (notificaciones) en tiempo real.

## Requisitos

- Node.js y npm
- Dependencias instaladas: `npm install`

## Configuración

Copia `.env.example` a `.env` y define la URL base de la API incluyendo `/api/v1`:

```bash
EXPO_PUBLIC_API_URL=http://localhost:4010/api/v1
```

La app usa `EXPO_PUBLIC_API_URL` como URL base de REST y Socket.IO. Si no se define, usa la URL de producción como respaldo.

## Scripts

```bash
npm start                 # Expo dev server
npm run web               # Expo en web
npm run android           # Expo run:android (build nativo)
npm run ios               # Expo run:ios (build nativo)
npm test                  # Pruebas puras con node --test
```

## Export web

Para generar el bundle web en `dist/` sin cargar `.env` (útil para apuntar a un backend local):

```bash
EXPO_NO_DOTENV=1 EXPO_PUBLIC_API_URL=http://localhost:4010/api/v1 npx expo export --platform web --clear
```

`dist/` es un artefacto ignorado por git.

## Mapa en Android

`react-native-maps` requiere una API key de Google Maps para Android. Antes de un build nativo, agrega `android.config.googleMaps.apiKey` en `app.json`:

```json
{
  "expo": {
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "TU_API_KEY_DE_GOOGLE_MAPS"
        }
      }
    }
  }
}
```

La vista web usa `LocationMap.web.jsx` y no requiere la key.

## Pruebas

```bash
npm test
```

Cubren validaciones, formato, estados, errores de API, clasificación de eventos en tiempo real, detección de errores de autenticación del socket (`UNAUTHORIZED`/token) con throttle de reconexión y contador de notificaciones sin leer.
