# Barbería Reservas — APTC106 (Grupo 3)

Sistema de reservas para una cadena de barberías: una API en **FastAPI** dividida en
dos microservicios, una **SPA en React** y una **app móvil en React Native (Expo)**,
todos sobre el mismo contrato de API.

Integrantes: Marcelo Baez · Gabriel Lafertte · Pablo Morales

## Arquitectura

```
                 ┌────────────────────┐        ┌──────────────────────┐
  web (React)    │  Vite dev server   │ /auth/*│  auth_service :8001  │  auth.db
  mobile (Expo) ─┤  / gateway HTTPS   ├───────►│  tokens + introspect │
                 │                    │ /api/* │                      │
                 │                    ├───────►│ booking_service :8002│  booking.db
                 └────────────────────┘        │ servicios, profesio- │
                                               │ nales, reservas      │
                                               └──────────────────────┘
```

* `auth_service/` — registro, login, logout, `/auth/me` e introspección de tokens (RFC 7662).
  Contraseñas con bcrypt, límite de intentos de login, credencial de servicio para `/auth/introspect`.
* `booking_service/` — CRUD de servicios, profesionales y reservas; patrones Repository, Service Layer y DTO;
  valida solapes de agenda (409) y usa *soft delete* para conservar el historial.
* `web/` — SPA React + TypeScript (cliente y administrador).
* `mobile/` — app Expo/React Native (rol cliente), construida a partir de los mockups de `docs/mockups/`.
  Ver [`mobile/README.md`](mobile/README.md).
* `scripts/seed.py` — carga servicios, profesionales, clientes y reservas de demostración.
* `docs/` — informes de las sumativas y mockups.

## Requisitos

* Python 3.12+ · Node 20+ · npm
* Para la app móvil: Expo Go en el teléfono (o Android Studio / EAS para generar el APK).

## Instalación y ejecución (desarrollo local)

Se usan tres terminales.

```bash
# 1) auth_service (puerto 8001)
cd auth_service
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8001

# 2) booking_service (puerto 8002)
cd booking_service
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8002

# 3) web (puerto 5173; Vite reenvía /auth/* → 8001 y /api/* → 8002)
cd web
npm install
npm run dev
```

Datos de prueba: `python scripts/seed.py` (con ambos servicios ya migrados).

| Usuario | Contraseña | Rol |
|---|---|---|
| admin@barberia.cl | admin123 | administrador |
| cliente@correo.cl | cliente123 | cliente |

### App móvil

```bash
cd mobile
npm install
cp .env.example .env     # EXPO_PUBLIC_USE_MOCK=true → datos de ejemplo sin backend
npx expo start
```

## Despliegue en la nube

| Componente | Dónde | Cómo |
|---|---|---|
| App móvil (versión web del prototipo Expo) | GitHub Pages: https://w4llker.github.io/barberia-reservas/ | `.github/workflows/deploy-mobile-web.yml` compila con `expo export -p web` y publica en cada push a `main` que toque `mobile/` |
| auth_service y booking_service | Render (plan gratuito) | `render.yaml` (Blueprint): Render → New → Blueprint → este repositorio |

La versión publicada en Pages usa `EXPO_PUBLIC_USE_MOCK=true`: navega por las cinco pantallas con
datos de ejemplo y no depende del backend. En el navegador el token se guarda en `sessionStorage`
(SecureStore solo existe en Android/iOS).

## Pruebas

```bash
cd auth_service && pytest        # 6 pruebas
cd booking_service && pytest     # 10 pruebas (introspección simulada)
```

## Variables de entorno

Nunca se versionan `.env` ni claves. Cada servicio trae un `.env.example`:

| Variable | Servicio | Descripción |
|---|---|---|
| `SECRET_KEY` | auth | Clave para firmar/derivar tokens |
| `SERVICE_KEY` | auth, booking | Credencial que booking envía en `X-Service-Key` al llamar a `/auth/introspect` |
| `AUTH_URL` | booking | URL del auth_service (`http://localhost:8001`) |
| `DATABASE_URL` | ambos | SQLite por defecto; PostgreSQL en la siguiente etapa |

## Flujo de trabajo en Git

* Rama `main` protegida; cambios por ramas `feature/*` y *pull request* con revisión.
* Mensajes de commit en formato convencional (`feat:`, `fix:`, `docs:`...).
* El APK de la app móvil se publica como adjunto en un *GitHub Release* con su hash SHA-256.

## Documentación

* `docs/informes/aptc106_s6grupo3.docx` — Sumativa 2: propuesta de aplicación.
* `docs/informes/aptc106_s9grupo3.docx` — Sumativa 3: propuesta y visualización al repositorio.
* `docs/informes/aptc106_s11grupo3.docx` — Sumativa 4: despliegue en la nube y prototipo móvil.
* `docs/mockups/` — mockups de la app móvil y flujo de navegación (`generar_mockups.py` los regenera).

## Licencia

MIT — ver [`LICENSE`](LICENSE).
