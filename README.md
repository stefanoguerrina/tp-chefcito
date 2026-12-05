# Chefcito

Aplicación web para planificar comidas a partir de los ingredientes disponibles y las
necesidades nutricionales del usuario. Funciona como una red social de recetas: se pueden
crear, guardar y reseñar recetas, seguir a otros usuarios, donar a los creadores y consultar a
un ChatBot con IA.

Trabajo práctico de la materia Desarrollo de Software, comisión 3K02.

| Legajo | Integrante |
|---|---|
| 54394 | Alí, Elías |
| 54653 | Guerrina, Stéfano |
| 54780 | Persig, Juan Andrés |
| 54323 | Schujman, Gastón Enrique |

La documentación del proyecto (propuesta, API, metodología, tracking, minutas, tests y deploy) está en
[docs/README.md](docs/README.md).

## Aplicación publicada

Se puede usar sin instalar nada en **https://chefcito-gold.vercel.app**, con los
[usuarios de prueba](#usuarios-de-prueba) (por ejemplo `juanperez` / `123456`). La API está en
https://chefcito-api.onrender.com/api. El primer ingreso después de un rato sin uso puede tardar
hasta 1 minuto, mientras se enciende el backend. Detalle del deploy y credenciales en
[docs/deploy.md](docs/deploy.md).

## Estructura

El repositorio tiene dos partes independientes que se comunican por una API REST:

| Carpeta | Contenido | Tecnologías |
|---|---|---|
| `backend/` | API REST | Node.js, Express 5, TypeScript, Prisma, MySQL |
| `frontend/` | Aplicación web | React 19, Vite, React Router, SASS |

Cada una tiene su propio `package.json` y su propio archivo `.env`, y se ejecuta por separado.

## Requisitos

- Node.js 22 o superior (incluye npm).
- Un servidor MySQL 8 al que se pueda conectar.
- Un navegador actualizado (Chrome, Edge o Firefox).

## Instalación

### 1. Crear la base de datos

Crear una base vacía en MySQL (desde MySQL Workbench o la terminal):

```sql
CREATE DATABASE chefcito CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
```

El juego de caracteres `utf8mb4` hace que los acentos y la "ñ" se guarden bien, y la
intercalación `ai_ci` hace que el buscador ignore mayúsculas y tildes.

### 2. Configurar el backend

Copiar `backend/.env.example` como `backend/.env` y completar los datos de la conexión a
MySQL:

```env
DATABASE_URL="mysql://root:CONTRASEÑA@localhost:3306/chefcito"
JWT_SECRET=cualquier-texto
```

| Variable | Obligatoria | Para qué |
|---|:-:|---|
| `DATABASE_URL` | Sí | Conexión a MySQL: usuario, contraseña, host, puerto y nombre de la base del paso 1. |
| `JWT_SECRET` | Sí | Clave con la que se firman las sesiones. Puede ser cualquier texto. |
| `GEMINI_API_KEY` | No | Clave de Google Gemini para Chefcito Bot. Se obtiene gratis en [Google AI Studio](https://aistudio.google.com/apikey). Sin ella el chat avisa que no está disponible. |
| `MERCADOPAGO_ACCESS_TOKEN` | No | Access Token de prueba de Mercado Pago para las donaciones (ver [Donaciones](#donaciones-opcional)). Sin él no se puede donar. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | No | Cuenta de [Cloudinary](https://cloudinary.com) para guardar las fotos subidas. Se usan en el deploy; sin ellas las fotos se guardan en `backend/uploads/`. |
| `PORT`, `CORS_ORIGINS`, `FRONTEND_URL` | No | Solo para el deploy. En local se usan los valores por defecto. |

El resto de la aplicación funciona sin las variables opcionales.

### 3. Instalar el backend y crear las tablas

```bash
cd backend
npm install
npx prisma db push
```

`prisma db push` crea las tablas a partir del modelo de datos (`backend/prisma/schema.prisma`).

### 4. Cargar los datos de prueba

Ejecutar completo el archivo [docs/demo-seed.sql](docs/demo-seed.sql) contra la base creada,
por ejemplo pegándolo en MySQL Workbench o desde la terminal:

```bash
mysql -u root -p chefcito < docs/demo-seed.sql
```

Carga categorías, ingredientes con valores nutricionales, usuarios, recetas, reseñas, seguidos y
donaciones de ejemplo. Se ejecuta una sola vez: si se vuelve a correr, falla a propósito para no
duplicar los usuarios.

### 5. Configurar e instalar el frontend

Copiar `frontend/.env.example` como `frontend/.env`. Ya trae la URL del backend en local:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

```bash
cd frontend
npm install
```

## Ejecución

En dos terminales separadas:

```bash
# Terminal 1: backend, en http://localhost:3000
cd backend
npm run dev

# Terminal 2: frontend, en http://localhost:5173
cd frontend
npm run dev
```

Abrir `http://localhost:5173` en el navegador. Si se cambia algo del `backend/.env`, hay que
reiniciar el backend.

## Usuarios de prueba

Para evaluar la **aplicación publicada**, ingresar con el nombre de usuario:

| Usuario | Contraseña | Rol |
|---|---|---|
| `juanperez` | `123456` | Usuario |
| `admindemo` | `123456` | Administrador |

La primera carga del backend después de un período sin uso puede tardar hasta un minuto.
Los detalles del despliegue están en [docs/deploy.md](docs/deploy.md#12-links-y-credenciales).

La tabla siguiente corresponde a la **instalación local** con `demo-seed.sql`. Todas esas
cuentas tienen la contraseña `123456` y admiten el nombre de usuario o el email indicado:

| Usuario | Email | Rol |
|---|---|---|
| `admindemo` | `admin.demo@chefcito.com` | Administrador |
| `juanperez` | `juan.perez.demo@chefcito.com` | Usuario |
| `mariagomez` | `maria.gomez.demo@chefcito.com` | Usuario |
| `carlosdiaz` | `carlos.diaz.demo@chefcito.com` | Usuario |
| `luciafernandez` | `lucia.fernandez.demo@chefcito.com` | Usuario |
| `martinlopez` | `martin.lopez.demo@chefcito.com` | Usuario |

`juanperez` es el más completo para recorrer la app: tiene ingredientes en su inventario (para
el filtro "Inventario" de los listados de recetas), sigue a otros usuarios (su inicio muestra
sus recetas y reseñas) y tiene donaciones recibidas y realizadas. `admindemo` entra al panel de
administración.

## Donaciones (opcional)

Las donaciones se pagan con Mercado Pago Checkout Pro en modo prueba, sin dinero real:

1. Crear una aplicación en [Mercado Pago Developers](https://www.mercadopago.com.ar/developers/panel/app)
   con el producto Checkout Pro y copiar su Access Token de prueba en
   `MERCADOPAGO_ACCESS_TOKEN` del `backend/.env`.
2. Reiniciar el backend.
3. Para pagar, iniciar sesión en Mercado Pago con un usuario de prueba comprador y usar una de
   las [tarjetas de prueba](https://www.mercadopago.com.ar/developers/es/docs/checkout-pro/additional-content/your-integrations/test/cards).
   El nombre del titular define el resultado: `APRO` aprueba el pago y `OTHE` lo rechaza.

El checkout se abre en otra pestaña y Chefcito detecta el pago solo, sin tener que volver desde
Mercado Pago.

## Scripts

| Carpeta | Comando | Qué hace |
|---|---|---|
| `backend/` | `npm run dev` | Compila y levanta la API, y la reinicia en cada cambio |
| `backend/` | `npm run build` | Build de producción en `dist/` |
| `backend/` | `npm start` | Levanta el build de producción |
| `frontend/` | `npm run dev` | Servidor de desarrollo |
| `frontend/` | `npm run build` | Build de producción en `dist/` |
| `frontend/` | `npm run preview` | Sirve el build de producción |
| `frontend/` | `npm run lint` | Revisa el código con ESLint |
| `backend/` | `npm test` | Tests unitarios y de integración (Vitest + Supertest) |
| `backend/` | `npm run test:db` | Crea las tablas en la base de test (`.env.test`) |
| `frontend/` | `npm test` | Test de componente (Vitest + Testing Library) |
| `frontend/` | `npm run test:e2e` | Test end-to-end en el navegador (Playwright) |

## Tests

La evidencia de la ejecución está en [docs/tests.md](docs/tests.md).

### Backend

```bash
cd backend
npm test
```

Los tests unitarios no usan la base. El test de integración tiene una parte que escribe en
la base (registro, login y ruta protegida), y para no tocar nunca la base de desarrollo usa una
base aparte. Solo corre si existe `backend/.env.test`; si no está, esa parte se saltea:

1. Copiar `backend/.env.test.example` como `backend/.env.test` con los datos de conexión de
   MySQL y otro nombre de base (por ejemplo `chefcito_test`).
2. Crear las tablas en esa base (si no existe, la crea): `npm run test:db`.
3. Correr `npm test`.

La ejecución de entrega tiene **40 casos aprobados de backend** (30 unitarios y 10 de
integración), incluidos los permisos de usuario y administrador y la conservación de reseñas
al desguardar una receta. Para acreditar la integración, ejecutar con `.env.test`: una
corrida que omita los casos con MySQL no sustituye la prueba completa.

### Frontend

```bash
cd frontend
npm test                          # test de componente
npx playwright install chromium   # solo la primera vez: descarga el navegador
npm run test:e2e                  # test end-to-end
```

El test end-to-end inicia sesión con `juanperez`, busca una receta y abre su detalle, así que
necesita la base de desarrollo con los datos de `demo-seed.sql`. Si el backend y el frontend no
están corriendo, los levanta solo. El reporte queda en `frontend/playwright-report/`
(`npx playwright show-report` lo abre).

Para ejecutar el mismo E2E contra la aplicación publicada, desde `frontend/` en PowerShell:

```powershell
$env:E2E_BASE_URL='https://chefcito-gold.vercel.app'
npm.cmd run test:e2e
Remove-Item Env:E2E_BASE_URL
```

Ese recorrido no modifica datos ni levanta servidores locales. La evidencia actualizada
(40 tests de backend, 4 de componente y 1 E2E) está en [docs/tests.md](docs/tests.md).

## Entrega y revisión docente

La propuesta y el modelo están en [docs/proposal.md](docs/proposal.md). El video de funcionamiento
está enlazado en [docs/README.md](docs/README.md) y debe incluirse también en el formulario de entrega.
El repositorio es público y tiene
[Issues habilitados](https://github.com/stefanoguerrina/tp-chefcito/issues) para las correcciones
de los docentes. API, seguimiento y despliegue están enlazados desde [docs/README.md](docs/README.md).

## Problemas comunes

- **Los acentos se ven mal** (por ejemplo "Ã¡" en vez de "á"): revisar el juego de caracteres
  del cliente y de la base (`utf8mb4`). El SQL de instalación comienza con `SET NAMES utf8mb4`.
  Corregir la importación en una base local de prueba; no borrar la base publicada.
- **El frontend no trae datos**: revisar que el backend esté corriendo y que
  `VITE_API_BASE_URL` apunte a él. Si se cambia el `.env` del frontend, reiniciar `npm run dev`.
- **Error de conexión a la base al levantar el backend**: revisar usuario, contraseña y nombre de
  la base en `DATABASE_URL`, y que MySQL esté corriendo.
