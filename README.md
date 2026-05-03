# 📝 Notas API

API REST para gestión de notas personales con autenticación JWT.
Construida con Express + TypeScript + SQLite. Incluye interfaz web.

## Stack

| Capa | Tecnología |
|---|---|
| Runtime | Node.js 22 |
| Lenguaje | TypeScript 5 (strict) |
| Framework | Express 4 |
| Base de datos | SQLite (better-sqlite3) |
| Auth | JWT stateless + bcryptjs |
| Tests unitarios | Vitest |
| BDD | Cucumber (Gherkin en español) |
| Contenerización | Podman / Docker |
| UI | HTML + CSS plano (sin frameworks) |

## Inicio rápido

```bash
# Local
npm install
npm run dev

# Con Podman
podman build -t notas-api .
podman run -d --name notas-api -p 3000:3000 \
  -e JWT_SECRET="$(openssl rand -base64 32)" \
  -e DB_PATH=/data/notas.db \
  -v $(pwd)/data:/data \
  notas-api
```

Abrir [http://localhost:3000](http://localhost:3000)

## API

### Autenticación

| Método | Ruta | Body | Descripción |
|---|---|---|---|
| POST | `/api/v1/auth/registro` | `{ email, password, nombre }` | Crear cuenta |
| POST | `/api/v1/auth/login` | `{ email, password }` | Iniciar sesión |
| POST | `/api/v1/auth/refresh` | `{ refreshToken }` | Renovar token |

### Notas (requiere `Authorization: Bearer <token>`)

| Método | Ruta | Body/Query | Descripción |
|---|---|---|---|
| GET | `/api/v1/notas` | — | Listar notas |
| GET | `/api/v1/notas/:id` | — | Obtener nota |
| POST | `/api/v1/notas` | `{ titulo, contenido? }` | Crear nota |
| PUT | `/api/v1/notas/:id` | `{ titulo?, contenido? }` | Editar nota |
| DELETE | `/api/v1/notas/:id` | — | Eliminar nota |

## Tests

```bash
# Unitarios (Vitest)
npm run test:unit

# Features (Cucumber / Gherkin en español)
npm run test:features

# Ambos
npm test
```

## Documentación del proyecto

| Archivo | Propósito |
|---|---|
| `docs/SOFTWARE_ARCHITECTURE.md` | Arquitectura del software |
| `docs/DESIGN.md` | Sistema de diseño visual (Google Labs standard) |
| `docs/adrs/` | Architecture Decision Records |

## Arquitectura

```
Cliente HTTP → Express Router → Auth Middleware → Servicios → SQLite
                                     ↓
                               Web UI (SPA)
```

- Separación clara entre rutas, lógica de negocio y datos
- Validación temprana con Zod en los controladores
- Auth stateless vía JWT (sin sesiones en servidor)
- Formato de error consistente: `{ error, code }`

## Licencia

MIT © [Jesús Becerra](https://github.com/jesusignaciob)
