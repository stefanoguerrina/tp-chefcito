# Chefcito — Backend

> Contexto de desarrollo para el agente de IA y para los integrantes del equipo.
> Leé este archivo antes de comenzar cualquier tarea sobre el backend.

---

## 1. Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Runtime | Node.js |
| Framework web | Express 5 |
| Lenguaje | TypeScript (compilado a CommonJS con `tsc`) |
| ORM | Prisma 5 (`@prisma/client`) |
| Base de datos | MySQL 8 (local en desarrollo, Aiven en el deploy) |
| Autenticación | JWT (`jsonwebtoken`) + contraseñas hasheadas con `bcrypt` |
| Validación de entrada | `express-validator` |
| Variables de entorno | `dotenv` |
| Fotos subidas | `multer` en memoria → Cloudinary (deploy) o `uploads/` (local) |
| Dev server | `tsc-watch` → reconstruye y reinicia en cada cambio |

### Scripts disponibles

```bash
npm run dev   # Compila en modo watch y levanta el servidor (puerto 3000)
npm run build # Build de producción: prisma generate + tsc (a dist/)
npm start     # Levanta el build de producción (node ./dist/server.js)
npm test      # Tests con Vitest (unitarios + integración con Supertest)
npm run test:db # Crea las tablas en la base de test (la de .env.test)
```

Los tests están junto al archivo que prueban (`*.test.ts`) y quedan fuera del build. El test de
integración (`src/app.integration.test.ts`) usa la base de test de `.env.test` (copiar
`.env.test.example`); sin ese archivo, la parte que escribe en la base se saltea. Detalle y
evidencia en [docs/tests.md](../docs/tests.md).

---

## 2. Variables de entorno (`.env`)

El archivo `.env` debe existir en `backend/` y **nunca se commitea**. Se crea copiando
[`.env.example`](.env.example), que lista todas las variables:

| Variable | Obligatoria | Para qué |
|---|:-:|---|
| `DATABASE_URL` | Sí | Conexión a MySQL que usa Prisma (`mysql://USER:PASSWORD@HOST:PORT/DBNAME`) |
| `JWT_SECRET` | Sí | Clave para firmar los JWT |
| `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL` | No | Chefcito Bot (sin la clave, `/api/assistant/chat` responde 503) |
| `MERCADOPAGO_ACCESS_TOKEN` | No | Donaciones (sin él, `/api/donations/checkout` responde 503) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | No | Fotos en Cloudinary (con las tres; sin ellas, en `uploads/`) |
| `PORT`, `CORS_ORIGINS`, `FRONTEND_URL` | No | Deploy: puerto, orígenes permitidos y URL pública del front |

> ⚠️ Nunca hardcodear URLs ni credenciales en el código. Siempre usar `process.env`.

En el deploy (Render, https://chefcito-api.onrender.com/api) estas variables se cargan en el
panel del servicio, no en un `.env`. Ver [docs/deploy.md](../docs/deploy.md).

---

## 3. Arquitectura — Patrón por feature (MVC ampliado)

El backend sigue un **modelo MVC por capas**, organizado por features dentro de `src/features/`.
Cada feature es autónoma: tiene sus propias carpetas de modelo, repositorio, servicio, controlador, middleware de validación y router.

```
backend/
├── prisma/
│   └── schema.prisma          # Esquema de la BD (fuente de verdad)
├── src/
│   ├── server.ts              # Entry point: levanta el servidor (listen) y el timer de donaciones
│   ├── app.ts                 # Arma y exporta la app: CORS, rutas y manejo de errores (sin listen)
│   ├── core/
│   │   ├── prismaClient.ts    # Singleton de PrismaClient — importar desde acá siempre
│   │   ├── fileStorage.ts     # Guarda y borra fotos subidas: Cloudinary (deploy) o uploads/ (local)
│   │   ├── cloudinaryClient.ts # Subida y borrado en Cloudinary con fetch y firma SHA-1 (sin SDK)
│   │   └── middleware/
│   │       ├── authMiddleware.ts        # verifyToken / verifyAdmin / verifyOwnerOrAdmin
│   │       ├── validationMiddleware.ts  # handleValidationErrors: el único, lo usan todas las rutas
│   │       └── errorMiddleware.ts       # 404 y errores inesperados en JSON (al final de app.ts)
│   ├── routes/
│   │   └── apiRouter.ts       # Router central que monta todos los sub-routers
│   └── features/
│       ├── auth/              # Login y registro
│       ├── user/              # CRUD de usuarios, fotos de perfil y portada
│       ├── admin/             # Panel admin: resumen y tabla paginada de usuarios
│       ├── rol/               # CRUD de roles y asignación a usuarios
│       ├── ingredient/        # CRUD de ingredientes
│       ├── ingredientCategory/ # CRUD de categorías de ingredientes
│       ├── nutritionalValue/  # CRUD de valores nutricionales
│       ├── category/          # CRUD de categorías de receta
│       ├── recipe/            # CRUD de recetas
│       ├── recipeIngredient/  # Ingredientes de una receta
│       ├── step/              # Pasos de una receta
│       ├── image/             # Imágenes de una receta (subida con multer)
│       ├── review/            # Reseñas de recetas
│       ├── userRecipe/        # Recetas guardadas
│       ├── inventory/         # Inventario de ingredientes del usuario
│       ├── search/            # Búsqueda rápida: categorías, recetas y usuarios en un solo pedido
│       ├── follow/            # "Seguir" a otros usuarios (sus "amigos" en la home)
│       ├── feed/              # Home: recetas y reseñas de amigos, top de recetas de la semana
│       ├── assistant/         # Chefcito Bot: chat con IA (Google Gemini)
│       ├── donation/          # Donaciones con Mercado Pago Checkout Pro
│       └── database/          # Health check de la conexión a la base
├── uploads/                   # Imágenes subidas en local (se crea sola, no se commitea)
```

### Estructura interna de cada feature

```
features/<nombre>/
├── models/           # Interfaces/tipos TS de dominio. Sin lógica, solo formas de datos.
├── repository/       # Única capa que habla con Prisma. Sin lógica de negocio.
├── services/         # Lógica de negocio. Orquesta el repositorio.
├── controllers/      # Recibe Request/Response de Express. Llama al servicio y responde.
├── middleware/       # Validaciones con express-validator específicas de la feature.
└── routes/           # Define el Router de Express con sus middlewares y handlers.
```

### Flujo de una request

```
Request HTTP
    │
    ▼ Router (routes/) — aplica middlewares de auth y validación
    ▼ Controller (controllers/) — parsea params/body, llama al service
    ▼ Service (services/) — lógica de negocio
    ▼ Repository (repository/) — queries a Prisma (única capa que toca la BD)
    ▼ PrismaClient → MySQL
```

---

## 4. Convenciones de código

### Nombres
- **Archivos de feature:** `PascalCase + sufijo` → `userRepository.ts`, `userService.ts`
- **Funciones/variables:** `camelCase`
- **Interfaces/Types:** `PascalCase`
- **Handlers de Express:** prefijo `handle` → `handleGetAllUsers`

### Comentarios obligatorios
- **Cabecera de archivo:** primera línea explicando qué hace el archivo
- **Funciones no triviales:** comentario previo con qué recibe y qué devuelve
- **Lógica no obvia:** explicar el "por qué", no el "qué"
- **Sin ruido:** no comentar lo que el código ya dice claramente

### Idioma
- Código, nombres de funciones/variables: **inglés**
- Comentarios, mensajes de error de la API, commits: **español**

---

## 5. Modelo de datos — Prisma Schema

El esquema vive en `prisma/schema.prisma`. **Es la fuente de verdad de la BD.**

### Modelos principales

| Modelo | Tabla | Descripción |
|--------|-------|-------------|
| `User` | `user` | Usuarios. Baja lógica con `deletedAt`. |
| `UserRole` | `userrole` | Tabla intermedia N:M entre `user` y `role`. |
| `role` | `role` | Roles de acceso (`id=1` = Admin). |
| `recipe` | `recipe` | Recetas creadas por usuarios. `servings` = porciones que rinde (para los valores nutricionales por porción). |
| `ingredient` | `ingredient` | Ingredientes globales. |
| `ingredientcategory` | `ingredientcategory` | Categorías de ingredientes. |
| `ingredientcategoryingredient` | — | Tabla intermedia N:M ingrediente↔categoría. |
| `nutritionalvalue` | `nutritionalvalue` | Valores nutricionales por ingrediente. |
| `inventory` | `inventory` | Ingredientes disponibles por usuario. |
| `recipeingredient` | — | Ingredientes requeridos por receta. |
| `recipecategory` | — | Categorías de una receta. |
| `step` | `step` | Pasos de preparación de una receta. |
| `userrecipe` | `userrecipe` | Vínculo usuario-receta: indica si está guardada y sostiene las reseñas. Desguardar conserva el vínculo si tiene reseñas. |
| `review` | `review` | Reseñas de usuarios sobre recetas. |
| `donation` | `donation` | Donaciones entre usuarios. |
| `follow` | `follow` | Quién sigue a quién (PK `idFollower + idFollowed`). |
| `image` | `image` | Imágenes asociadas a recetas. |

### Comandos Prisma útiles

```bash
npx prisma db push         # Aplica cambios del schema a la BD (dev sin migraciones)
npx prisma generate        # Regenera el cliente tras modificar schema.prisma
npx prisma studio          # GUI para explorar la BD
npx prisma migrate dev --name <nombre>  # Crea una migración nombrada
```

> ⚠️ **Siempre correr `npx prisma generate` después de modificar `schema.prisma`.**

---

## 6. Autenticación y autorización

- Auth propia con **JWT**. El token se emite en `POST /api/auth/login`.
- **Niveles de acceso:**
  - `USER` — usuario estándar (acceso a sus propios datos)
  - `ADMIN` — acceso total (rol `id=1` en tabla `role`, campo `isAdmin` en el payload del JWT)

### Middlewares de auth (`core/middleware/authMiddleware.ts`)

| Middleware | Cuándo usarlo |
|-----------|--------------|
| `verifyToken` | Toda ruta que requiera usuario autenticado. Agrega `req.user`. |
| `readOptionalToken` | Rutas públicas que suman algo si hay sesión (ej. `GET /recipes/:id`). Si el token es válido agrega `req.user`; si falta o es inválido, sigue sin usuario (no responde 401). |
| `verifyAdmin` | Rutas solo para administradores. Usar **después** de `verifyToken`. |
| `verifyOwnerOrAdmin` | Permite acceso si el usuario es el dueño del recurso (`params.id`) **o** es admin. |

---

## 7. Validación de entrada

Se usa **`express-validator`** en la carpeta `middleware/` de cada feature.

### Patrón establecido

```typescript
// 1. Definir reglas como array exportado
export const validateCreateUser = [
  body('email').isEmail().withMessage('Email inválido.'),
];

// 2. En el router: reglas → handleValidationErrors (el de core, no se copia por feature) → controller
import { handleValidationErrors } from '../../../core/middleware/validationMiddleware.js';
router.post('/', validateCreateUser, handleValidationErrors, createUser);

// Si falla, responde 422 { message, errors: [{ campo, mensaje }] }.
```

---

## 8. Protección contra SQL Injection

> **TL;DR: Prisma nos protege automáticamente. Nunca concatenar strings en queries.**

### Por qué estamos protegidos

Prisma usa **prepared statements** (queries parametrizadas) para **todas** las operaciones del ORM.
Cuando escribís:

```typescript
prisma.user.findFirst({ where: { username: inputDelUsuario } })
```

Prisma genera internamente:

```sql
SELECT * FROM user WHERE username = ?  -- el ? es un parámetro, no texto interpolado
```

El valor de `inputDelUsuario` **nunca se interpola como texto SQL**.
La BD lo recibe como un valor binario separado del query, haciendo imposible que algo como `' OR '1'='1` sea interpretado como código SQL.

### Regla crítica: usar `$queryRaw` solo con tagged templates

El único riesgo sería usar las APIs de raw SQL **mal**:

```typescript
// ❌ MAL — vulnerable a SQL Injection
const nombre = req.body.name;
const result = await prisma.$queryRawUnsafe(`SELECT * FROM user WHERE name = '${nombre}'`);

// ✅ BIEN — tagged template literal: Prisma parametriza automáticamente
const result = await prisma.$queryRaw`SELECT * FROM user WHERE name = ${nombre}`;

// ✅ BIEN — helper Prisma.sql
import { Prisma } from '@prisma/client';
const result = await prisma.$queryRaw(Prisma.sql`SELECT * FROM user WHERE name = ${nombre}`);
```

**Regla simple:** si usás el tagged template literal de Prisma (backticks sin concatenación), estás seguro.
Si armás un string manualmente con concatenación → riesgo de inyección.

### Segunda capa: express-validator

Aunque Prisma ya protege, `express-validator` agrega defensa en profundidad:
- Valida **tipos** antes de que lleguen al repositorio (`isInt`, `isEmail`, `isISO8601`)
- Hace `trim()` para eliminar espacios y caracteres extraños
- Rechaza con **422** si los datos no tienen el formato esperado

### Resumen del flujo de seguridad

```
Input del usuario
    │
    ▼  express-validator: valida tipo, formato, longitud → rechaza 422 si falla
    ▼  Service: lógica de negocio sin tocar SQL
    ▼  Prisma ORM: genera prepared statements automáticamente
    ▼  MySQL: recibe parámetros binarios, nunca código SQL inyectable
```

---

## 9. Manejo de errores HTTP

| Código | Cuándo usarlo |
|--------|--------------|
| `200 OK` | Operación exitosa con datos |
| `201 Created` | Recurso creado exitosamente |
| `204 No Content` | Operación exitosa sin datos de respuesta |
| `400 Bad Request` | Parámetros malformados (ej. ID no numérico) |
| `401 Unauthorized` | Token ausente o inválido |
| `403 Forbidden` | Token válido pero sin permisos suficientes |
| `404 Not Found` | Recurso no encontrado |
| `409 Conflict` | Duplicados (username o email ya en uso) |
| `422 Unprocessable Entity` | Errores de validación (`express-validator`) |
| `500 Internal Server Error` | Errores inesperados del servidor |

> Los controllers nunca devuelven errores crudos de Prisma o JS al cliente. Siempre mensajes amigables en español.

---

## 9.1 Imágenes de recetas (subida de archivos)

Las fotos **no se guardan en la base de datos**. `POST/PATCH /api/recipes/:idRecipe/images`
aceptan dos formatos:

- **Archivo** (`multipart/form-data`, campo `image`): lo procesa `multer`
  (`features/image/middleware/imageUploadMiddleware.ts`, en memoria), que valida tipo (JPG,
  PNG, WEBP, GIF) y tamaño (máx. 2 MB). El controller lo guarda con `saveUploadedImage`
  (`core/fileStorage.ts`) con un nombre único: en Cloudinary si están las variables
  `CLOUDINARY_*` (el deploy) o en `backend/uploads/recipes/` si no (local).
- **Link externo** (JSON, campo `imageUrl`): debe empezar con `http://` o `https://`.
  Ya no se aceptan data URLs en base64.

En la columna `image.imageUrl` (`VARCHAR(500)`) queda solo el link de Cloudinary, la ruta
pública (ej. `/uploads/recipes/recipe-123.webp`) o el link externo. Express sirve la carpeta en
`/uploads`. Al reemplazar o borrar una imagen, o al borrar la receta, la foto se elimina de
Cloudinary o del disco (`deleteUploadedImage`). Las fotos de perfil e ingredientes siguen el
mismo esquema.
El frontend comprime la foto (WebP, máx. 1280px) antes de subirla.

---

## 10. Baja lógica (Soft Delete)

Los usuarios **no se eliminan físicamente** de la BD.
Se usa el campo `deletedAt: DateTime?` en el modelo `User`.

- **Dar de baja:** `userRepository.softDelete(id)` → setea `deletedAt = new Date()`
- **Restaurar:** `userRepository.restore(id)` → setea `deletedAt = null`
- **Queries activos:** siempre filtran `where: { deletedAt: null }`
- **Queries de inactivos:** filtran `where: { deletedAt: { not: null } }`

Si otro modelo necesita soft delete en el futuro, replicar este mismo patrón.

---

## 11. Singleton de Prisma

Siempre importar el cliente desde `src/core/prismaClient.ts`.
**Nunca** instanciar `new PrismaClient()` en otro archivo.

```typescript
import prisma from '../../../core/prismaClient.js';
```

Esto evita abrir múltiples conexiones innecesarias a la BD.

---

## 12. Cómo agregar una nueva feature

1. Crear carpeta `src/features/<nombre>/` con subcarpetas: `models/`, `repository/`, `services/`, `controllers/`, `middleware/`, `routes/`
2. Definir el modelo en `schema.prisma` (si aplica) y correr `npx prisma generate`
3. Implementar en orden: **model → repository → service → controller → middleware → router**
4. Montar el nuevo router en `src/routes/apiRouter.ts`
5. Todo archivo nuevo lleva la cabecera de comentario obligatoria

---

## 13. Pautas académicas (DSW)

### Regularidad ✅
- [x] Desarrollado en JavaScript/TypeScript
- [x] Framework web: Express
- [x] API REST expuesta al frontend
- [x] BD persistente externa: MySQL
- [x] ORM/mapper: Prisma
- [x] Arquitectura por capas (MVC + Repository)
- [x] Validación de entrada con mensajes de error apropiados
- [x] Dependencias registradas en `package.json`

### Aprobación ✅
- [x] Login con autenticación propia (JWT + bcrypt)
- [x] Al menos 2 niveles de acceso (USER / ADMIN)
- [x] Rutas protegidas por nivel de acceso
- [x] Ambientes con `.env` (desarrollo) y `.env.test` (base de test)
- [x] 1 test automatizado por integrante: cinco suites y 30 casos unitarios, ver [docs/tests.md](../docs/tests.md)
- [x] 1 suite de integración: 10 casos con Supertest, incluidos persistencia y autorización de usuario/administrador

Ejecución completa del 05/12/2026: **40 casos aprobados, sin omitidos**, con la base
`chefcito_test` separada. La regresión de guardados comprueba que desguardar una receta no
elimine las reseñas que dependen del mismo vínculo.

---

## 14. Equipo y workflow Git

- **Líder de equipo:** Stéfano Guerrina (revisa y mergea PRs a `main`)
- Ramas desde `develop`, nombres en inglés
- PRs con descripción breve
- **Nunca** mergear directo a `main`
