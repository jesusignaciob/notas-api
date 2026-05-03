# SOFTWARE ARCHITECTURE — Notas API

> **Última actualización:** 2026-05-03
> **Versión:** 0.1.0
> **Propietario:** Nicagio 😬

---

## 1. Propósito y Alcance

API REST para gestión de notas personales con autenticación.
Cada usuario puede crear, listar, editar y eliminar sus propias notas.

**¿Qué NO hace?** (límites explícitos)
- No es multi-tenant ni colaborativo
- No tiene UI web — solo API
- No tiene notificaciones ni sharing

**Criterios de éxito:**
- CRUD completo de notas funcional
- Auth por JWT funcionando
- Tests pasando en CI

---

## 2. Stack Técnico

| Capa | Tecnología | Versión | Razón |
|---|---|---|---|
| Runtime | Node.js | 22.x | Conocido, maduro |
| Lenguaje | TypeScript | 5.x | Strict mode |
| Framework | Express | 4.x | Liviano, suficiente |
| DB | SQLite (better-sqlite3) | — | Sin servidor, embebido, ADR-002 |
| Auth | JWT (jsonwebtoken) | — | Stateless, ADR-003 |
| Testing | Vitest | 2.x | Rápido, nativo TS |
| Features | @cucumber/cucumber | — | BDD, ADR-001 |
| Hashing | bcryptjs | — | ADR-003 |
| CI | GitHub Actions | — | |

> Ver ADR-001 (Decisión fundacional), ADR-002 (SQLite), ADR-003 (Auth)

---

## 3. Arquitectura

### Diagrama de Alto Nivel

```mermaid
flowchart TB
    subgraph Client
        A[Cliente HTTP]
    end
    subgraph API
        B[Express Router]
        C[Auth Middleware]
        D[Rate Limiter]
    end
    subgraph Core [Capa de Negocio]
        E[Auth Service]
        F[Notas Service]
    end
    subgraph Data
        G[(SQLite)]
    end

    A --> B
    B --> C
    B --> D
    C --> E
    C --> F
    E --> G
    F --> G
```

### Principios Arquitectónicos

1. **Separación clara** — Rutas no contienen lógica de negocio. Solo enrutan y llaman servicios.
2. **Validación temprana** — Los controladores validan input con Zod antes de llegar a servicios.
3. **Stateless** — La API no guarda estado de sesión. Todo viaja en el JWT.
4. **Error consistente** — Todos los errores tienen formato `{ error: string, code: string }`.

### Estructura de Módulos

| Módulo | Responsabilidad | Tests |
|---|---|---|
| `api/routes` | Definición de rutas Express | Integración (Supertest) |
| `api/middleware` | Auth, rate limit, error handler | Integración |
| `core/auth` | Registro, login, verificación JWT | Unitarias + Features |
| `core/notas` | CRUD de notas | Unitarias + Features |
| `shared/types` | Tipos compartidos | — |
| `shared/errors` | Clases de error tipadas | Unitarias |

---

## 4. Modelo de Datos

```sql
CREATE TABLE usuarios (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    nombre TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE notas (
    id TEXT PRIMARY KEY,
    usuario_id TEXT NOT NULL,
    titulo TEXT NOT NULL,
    contenido TEXT NOT NULL DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE INDEX idx_notas_usuario ON notas(usuario_id);
```

### Relaciones

```mermaid
erDiagram
    Usuario ||--o{ Nota : tiene
    Usuario {
        string id PK
        string email UK
        string nombre
        string password_hash
    }
    Nota {
        string id PK
        string usuario_id FK
        string titulo
        string contenido
        datetime created_at
        datetime updated_at
    }
```

---

## 5. Contratos de API

### Autenticación

| Método | Ruta | Auth | Body | Respuesta |
|---|---|---|---|---|
| POST | /api/v1/auth/registro | No | email, password, nombre | { usuario } |
| POST | /api/v1/auth/login | No | email, password | { token, refreshToken } |
| POST | /api/v1/auth/refresh | No | refreshToken | { token, refreshToken } |

### Notas

| Método | Ruta | Auth | Body/Query | Respuesta |
|---|---|---|---|---|
| GET | /api/v1/notas | JWT | — | { notas: Nota[] } |
| GET | /api/v1/notas/:id | JWT | — | Nota |
| POST | /api/v1/notas | JWT | titulo, contenido | Nota |
| PUT | /api/v1/notas/:id | JWT | titulo?, contenido? | Nota |
| DELETE | /api/v1/notas/:id | JWT | — | { ok: true } |

### Errores

```json
// Formato único
{ "error": "Descripción del error", "code": "ERROR_CODE" }

// Códigos:
// VALIDATION_ERROR → input inválido
// UNAUTHORIZED     → token faltante o inválido
// NOT_FOUND        → recurso no existe
// RATE_LIMITED     → demasiadas requests
```

---

## 6. Estrategia de Pruebas

| Capa | Framework | Objetivo |
|---|---|---|
| Features (BDD) | @cucumber/cucumber | Validar comportamientos desde Gherkin |
| Unitarias | Vitest | Lógica de servicios, edge cases |
| Seguridad | Vitest | Hashing, JWT, rate limiting |

### Ejecución

```bash
npm run test:unit     # Vitest
npm run test:features # Cucumber
npm test              # Ambos
```

---

## 7. ADRs Vinculados

| # | Título | Estado |
|---|---|---|
| 001 | Stack fundacional (Express + TS + better-sqlite3) | ✅ Aceptado |
| 002 | Base de datos SQLite embebida | ✅ Aceptado |
| 003 | Autenticación stateless con JWT | ✅ Aceptado |
