# BarberApp — app móvil (React Native + Expo)

Cliente móvil del sistema de reservas. Consume la **misma API** que la web
(`auth_service` en `/auth/*`, `booking_service` en `/api/*`) y sigue los mockups
de `docs/mockups/` (Sumativa 3).

## Pantallas y navegación

| Ruta (expo-router) | Pantalla del mockup | Endpoints |
|---|---|---|
| `app/(auth)/login.tsx` | 1. Inicio de sesión | `POST /auth/login` |
| `app/(auth)/registro.tsx` | Registro | `POST /auth/registro` |
| `app/(tabs)/index.tsx` | 2. Mis reservas | `GET /api/reservas` |
| `app/(tabs)/nueva.tsx` | 3. Nueva reserva | `GET /api/servicios`, `GET /api/profesionales`, `POST /api/reservas` (409 si choca) |
| `app/reserva/[id].tsx` | 4. Detalle / confirmación | `GET`, `PATCH`, `DELETE /api/reservas/{id}` |
| `app/(tabs)/cuenta.tsx` | 5. Mi cuenta | `GET /auth/me`, `POST /auth/logout` |

Sin sesión se muestra la pila `(auth)`; con sesión, la barra de pestañas
**Reservas · Nueva · Cuenta** (`app/_layout.tsx`). El token se guarda en
`expo-secure-store`, nunca en texto plano.

## Ejecutar en desarrollo

```bash
cd mobile
npm install
cp .env.example .env      # EXPO_PUBLIC_USE_MOCK=true usa los datos de los mockups
npx expo start            # escanear el QR con Expo Go (Android/iOS)
```

Para apuntar al backend real: `EXPO_PUBLIC_USE_MOCK=false` y
`EXPO_PUBLIC_API_URL=http://<IP-de-tu-PC>:8002` (el teléfono no ve `localhost`).

## Distribución fuera de tienda (APK)

```bash
npm i -g eas-cli && eas login
npm run build:apk          # perfil "preview" de eas.json → .apk
```

El `.apk` se publica como adjunto en un *GitHub Release* del repositorio,
junto con su hash SHA-256.
