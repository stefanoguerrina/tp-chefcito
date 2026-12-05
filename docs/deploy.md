# Deploy

Qué es el deploy de Chefcito, qué pide la cátedra, qué servicios se usan (todos con plan
gratis), cómo se resuelven las fotos, los pasos en orden, los riesgos y, al final, los links y
las credenciales de la aplicación publicada.

Revisión de entrega: **05/12/2026**. La aplicación está preparada para la defensa del 14/12.
Las instrucciones de instalación inicial no son un procedimiento para reiniciar la base publicada.

## 1. Qué es hacer el deploy

En desarrollo, Chefcito funciona en la computadora de cada uno: MySQL local, el backend en
`localhost:3000` y el frontend en `localhost:5173`. Hacer el deploy es poner esas mismas piezas
en servidores de internet, para que cualquiera (los profesores) entre desde un link, sin
instalar nada. **Está publicado desde el 12/10/2026**: los links están en la
[sección 12](#12-links-y-credenciales).

El código casi no cambia: cambia **dónde corre** cada parte y **cómo se configura**. Lo que en
local está en los `.env`, en el deploy se carga como variables de entorno en el panel de cada
servicio. El único cambio de código fue dónde se guardan las fotos (sección 4).

```mermaid
flowchart LR
    U[Navegador del usuario] -->|HTML, JS y CSS| F[Frontend en Vercel<br>build estático de Vite]
    U -->|pedidos /api con el token| B[Backend en Render<br>Express + Prisma]
    U -->|fotos, link https| C[(Cloudinary<br>fotos subidas)]
    B --> D[(MySQL en Aiven)]
    B -->|sube y borra fotos| C
    B --> MP[Mercado Pago]
    B --> G[Google Gemini]
```

| Pieza | En local | En el deploy |
|---|---|---|
| Base de datos | MySQL instalado en la PC | MySQL "gestionado" en Aiven: el proveedor lo mantiene encendido y con backups |
| Backend | `npm run dev` (compila y reinicia en cada cambio) | En Render: `npm run build` una vez y `npm start` (el build de producción en `dist/`) |
| Fotos subidas | Carpeta `backend/uploads/` | Cloudinary, un servicio externo de imágenes (sección 4) |
| Frontend | Servidor de desarrollo de Vite | En Vercel: `npm run build` genera archivos estáticos (`frontend/dist/`) |

## 2. Qué pide la cátedra

Ver [consigna-catedra.md](consigna-catedra.md):

- Para la Aprobación Directa se entregan **"Links de Deploy"** y **"Credenciales para utilizar
  la aplicación deployada"** (sección 3.3 de la consigna). Esos datos van al final de este
  documento y en el formulario de entrega.
- La base de datos **"no debe requerir ejecutarse en local"** (FAQ, bases de datos): tiene que
  ser un servicio al que el backend se conecte por red. El MySQL de Aiven lo cumple.
- "Definir ambientes" ya está cumplido con los `.env`: el deploy es un ambiente más
  (producción), con sus propias variables.

La consigna no exige un proveedor en particular ni que sea pago. Lo que importa es que la app
funcione desde el link el día que la prueben los profesores, con los datos de demo cargados.

## 3. Servicios: todo con plan gratis

La facultad no da recursos para hosting, así que todo el deploy usa planes gratis.

| Parte | Servicio | Qué da el plan gratis | Limitación que hay que aceptar |
|---|---|---|---|
| Frontend | [Vercel](https://vercel.com) (Hobby) | Hosting de sitios estáticos con `https` | Ninguna para este uso |
| Backend | [Render](https://render.com) (Free) | Un servicio Node con `https`, 750 horas por mes (alcanza para tenerlo todo el mes) | Se apaga a los 15 minutos sin uso y tarda hasta 1 minuto en volver a encenderse. Su disco es temporal: se borra en cada reinicio |
| Base de datos | [Aiven](https://aiven.io) (servicio MySQL existente) | MySQL 8.4 administrado, con almacenamiento persistente | La entrega utiliza la instancia ya creada; consultar la disponibilidad y condiciones actuales del proveedor para nuevas altas |
| Fotos | [Cloudinary](https://cloudinary.com) (Free) | 25 créditos por mes. Cada crédito equivale a 1 GB guardado, 1 GB descargado o 1000 transformaciones | Ninguna para este uso: las fotos ya llegan comprimidas (WebP, 1280 px) |

Los servicios ya están configurados para esta entrega. La disponibilidad, condiciones y
cuotas de los planes dependen de cada proveedor; confirmarlas al crear una cuenta o servicio nuevo.

Conviene crear las cuentas con un mail del equipo al que tengan acceso todos (o con la cuenta de
GitHub de quien haga el deploy) y guardar las contraseñas en un lugar compartido del grupo,
fuera del repositorio.

Desde qué rama se publica: **`main`**. Render y Vercel están conectados a esa rama. La última
integración general es el [#43](https://github.com/stefanoguerrina/tp-chefcito/pull/43), y el
ajuste de categorías de las tarjetas está en
[`a6321df`](https://github.com/stefanoguerrina/tp-chefcito/commit/a6321df). Cada actualización
de `main` puede disparar un despliegue según el directorio modificado (ver
[sección 10](#10-mantenimiento)).

## 4. Las fotos: por qué Cloudinary

### 4.1 El problema

Las fotos de recetas, perfiles e ingredientes hoy se guardan como archivos en
`backend/uploads/` (la base solo guarda la ruta, por ejemplo `/uploads/recipes/x.webp`). En
Render gratis el disco es temporal: cada vez que el backend se apaga por falta de uso, se
reinicia o se vuelve a publicar, arranca con la carpeta vacía y **las fotos subidas
desaparecen**. Un profesor que suba una foto al probar la app la vería rota un rato después.

### 4.2 La solución

El backend sube cada foto a **Cloudinary**, un servicio de almacenamiento de imágenes, y en la
base guarda el link `https` que devuelve Cloudinary (por ejemplo
`https://res.cloudinary.com/<cuenta>/image/upload/v123/chefcito/recipes/x.webp`). Las fotos
ya no dependen del disco del backend.

Es el mismo patrón que ya se usa con Mercado Pago y Gemini: un servicio externo que llama solo
el backend, con `fetch` (sin SDK ni dependencias nuevas) y con las claves en variables de
entorno.

```mermaid
sequenceDiagram
    participant N as Navegador
    participant B as Backend (Render)
    participant C as Cloudinary
    participant D as MySQL (Aiven)
    N->>B: PATCH /api/users/5/avatar (archivo "image")
    Note over B: multer valida tipo y tamaño (hasta 2 MB)<br>y deja el archivo en memoria
    B->>C: POST /image/upload (archivo + firma)
    C-->>B: secure_url (link https)
    B->>D: guarda el link en User.avatarUrl
    B->>C: borra la foto anterior (si había)
    B-->>N: 200 usuario con el link nuevo
    N->>C: GET de la foto (directo, sin pasar por el backend)
```

Por qué conviene:

- **El frontend no cambia.** `resolveImageUrl`
  ([imageUrl.js](../frontend/src/shared/utils/imageUrl.js)) ya muestra tal cual cualquier link
  `http(s)`; solo le antepone el dominio del backend a las rutas `/uploads/...`.
- **La base no cambia.** Las columnas (`image.imageUrl`, `User.avatarUrl`, `User.coverUrl`,
  `ingredient.imagePath`) ya guardan texto: una ruta o un link.
- **El desarrollo local no cambia.** Si las variables `CLOUDINARY_*` no están cargadas, las
  fotos se siguen guardando en `backend/uploads/` como hoy (igual que Gemini, que sin su clave
  simplemente no se usa). Nadie del equipo necesita una cuenta de Cloudinary para programar y
  los tests no cambian.
- **Las fotos de los datos de demo ya son links externos** (`placehold.co`), así que no se
  tocan.

Alternativas que se descartaron:

| Alternativa | Por qué no |
|---|---|
| Pagar un hosting con disco persistente (Railway, Render pago) | Cuesta dinero |
| Supabase Storage (gratis, 1 GB) | El proyecto gratis se pausa tras una semana sin uso: puede pasar entre la entrega y la defensa |
| Cloudflare R2 o Amazon S3 | Piden tarjeta, y su firma de pedidos es bastante más compleja |
| Guardar las fotos dentro de la base | La base gratis tiene 1 GB, y va contra lo que ya se decidió: en la base se guarda la ruta, no la imagen |
| Un servidor propio gratis (Oracle Cloud) | Pide tarjeta y hay que administrar un servidor Linux (https, reinicios, actualizaciones) |

### 4.3 Qué cambió en el código

Solo el backend. El frontend y la base quedaron igual.

| Archivo | Qué hace |
|---|---|
| [cloudinaryClient.ts](../backend/src/core/cloudinaryClient.ts) | Cliente mínimo de Cloudinary con `fetch` (como el de Mercado Pago): sube una foto, la borra y reconoce si un link es de nuestra cuenta |
| [fileStorage.ts](../backend/src/core/fileStorage.ts) | `saveUploadedImage`: con las variables `CLOUDINARY_*` sube la foto a Cloudinary y devuelve su link `https`; sin ellas la escribe en `backend/uploads/<carpeta>/` y devuelve `/uploads/...`. `deleteUploadedImage`: borra de Cloudinary o del disco según el link guardado; ignora los links externos y nunca lanza errores |
| `imageUploadMiddleware.ts`, `ingredientImageUploadMiddleware.ts`, `userImageUploadMiddleware.ts` | multer usa `memoryStorage`: valida tipo y tamaño igual que antes, pero deja el archivo en memoria (`req.file.buffer`) en vez de escribirlo en el disco |
| `imageController.ts`, `ingredientController.ts`, `userController.ts` | Guardan la foto con `saveUploadedImage` y pasan el link al service. Si la operación falla después (receta inexistente, sin permiso), borran la foto recién guardada |
| Services de receta, imagen, ingrediente y usuario | Al reemplazar o borrar, llaman a `deleteUploadedImage` |
| `imageValidationMiddleware.ts` | Se quitó `discardUploadIfInvalid`: como la foto se guarda recién en el controller, si la validación falla no queda nada que limpiar |

Cómo se llama a Cloudinary sin SDK (su API de subida firmada):

- **Subir:** `POST https://api.cloudinary.com/v1_1/<cloud_name>/image/upload`, un `FormData`
  con `file`, `public_id` (por ejemplo `chefcito/recipes/recipe-7-1712345678-ab12cd`),
  `timestamp`, `api_key` y `signature`. Responde `secure_url`, el link que se guarda en la base.
- **Borrar:** `POST https://api.cloudinary.com/v1_1/<cloud_name>/image/destroy` con
  `public_id`, `timestamp`, `api_key` y `signature`. El `public_id` se saca del link guardado
  (lo que sigue a `/upload/v<número>/`, sin la extensión).
- **Firma:** SHA-1 (módulo `crypto`, que viene con Node) de los parámetros ordenados
  alfabéticamente (`public_id=...&timestamp=...`) seguidos del `API Secret`. Así Cloudinary
  sabe que el pedido viene del backend sin que el secreto viaje nunca.

## 5. Qué tiene el repositorio para el deploy

| Qué | Dónde |
|---|---|
| `npm run build` y `npm start` en el backend (incluye `prisma generate`) | `backend/package.json` |
| Node 22 o más nuevo (`engines`), para que Render y Vercel no usen uno viejo: Vite 8 y TypeScript 6 lo piden | `backend/package.json`, `frontend/package.json` |
| El puerto se toma de `PORT` (lo define Render) | `backend/src/server.ts` |
| Orígenes permitidos por CORS configurables con `CORS_ORIGINS` | `backend/src/app.ts` |
| La vuelta desde Mercado Pago usa `FRONTEND_URL`; con `https` vuelve sola al sitio (`auto_return`) | `features/donation` |
| La revisión de donaciones vencidas corre al arrancar y cada 10 minutos, así que se pone al día cada vez que Render enciende el backend | `backend/src/server.ts` |
| Fotos en Cloudinary si están las variables `CLOUDINARY_*` (sección 4) | `backend/src/core/` |
| Chequeo de salud con la base: `GET /api/database/health` | `features/database` |
| El frontend lee la URL del backend de `VITE_API_BASE_URL` | `frontend/src/shared/config/config.js` |
| Regla que manda todas las rutas a `/index.html`. React Router resuelve las rutas en el navegador: sin la regla, entrar directo a `/admin` o recargar `/recetas/3` le pide ese archivo a Vercel, que no existe, y da 404 | `frontend/vercel.json` |
| CORS del frontend: Vercel responde por defecto `Access-Control-Allow-Origin: *` (cualquier sitio puede leer sus archivos), y una auditoría lo marcó como hallazgo medio (OWASP A05). La regla `headers` lo reemplaza por el dominio del frontend. La app no se entera: el navegador no revisa CORS en los pedidos a su propio dominio, y las vistas previas de Vercel también siguen funcionando. Si cambia el dominio del frontend, cambiarlo también acá | `frontend/vercel.json` |

## 6. Paso a paso

El orden importa: el backend necesita la URL de la base y las claves de Cloudinary, el frontend
la URL del backend, y el backend a su vez la del frontend (CORS y Mercado Pago). Por eso el
backend se configura dos veces. Así se hizo el 12/10/2026; las notas "En la práctica" son lo
que no estaba previsto en el plan.

### 6.1 Cloudinary

1. Crear la cuenta en Cloudinary (gratis, se puede entrar con GitHub o Google).
2. En el panel (**Dashboard** o **Settings → API Keys**) copiar **Cloud name**, **API Key** y
   **API Secret**. Las tres van a variables del backend (sección 7); el `API Secret` es secreto.
3. No hace falta crear carpetas: cada foto se sube con un nombre que empieza con
   `chefcito/recipes/`, `chefcito/users/` o `chefcito/ingredients/`.
4. Opcional, para probarlo antes del deploy: cargar las tres variables en el `backend/.env`
   local, subir una foto desde la app y verificar que aparece en la Media Library de Cloudinary
   y que su link es de `res.cloudinary.com`. Después borrarlas del `.env` si no se quieren usar
   en local.

### 6.2 Base de datos (Aiven)

La instancia de esta entrega ya existe. Estos pasos describen la configuración de una
instancia nueva o vacía, no deben repetirse para grabar el video o publicar código.

1. Usar el servicio **MySQL** del proyecto. Para una instalación independiente, crear otra
   instancia con un plan disponible en ese momento.
2. Copiar la **Service URI** del panel. Tiene la forma
   `mysql://avnadmin:<contraseña>@<host>:<puerto>/defaultdb?ssl-mode=REQUIRED`.
3. Adaptar los parámetros a Prisma, que no utiliza `ssl-mode`. Para una conexión con
   validación del certificado, descargar el CA del proyecto y usar
   `?sslcert=/ruta/privada/ca.pem&sslaccept=strict`. La ruta debe existir en el equipo o
   servicio que realiza la conexión. La URL y el certificado se configuran fuera del repositorio.
4. Revisar el juego de caracteres de la base (desde MySQL Workbench conectado a Aiven):
   `SELECT @@character_set_database, @@collation_database;` tiene que dar `utf8mb4` y
   `utf8mb4_0900_ai_ci`. Si no, `ALTER DATABASE defaultdb CHARACTER SET utf8mb4 COLLATE
   utf8mb4_0900_ai_ci;` **antes** de crear las tablas. Sin esto el buscador distingue tildes y
   mayúsculas, y pueden romperse los acentos.
   En la práctica: Aiven dio MySQL 8.4 ya en `utf8mb4_0900_ai_ci`, así que no hubo que
   cambiarla. Aiven además exige clave primaria en todas las tablas
   (`sql_require_primary_key`); todas las del esquema la tienen.
5. **Solo para una base nueva y vacía**, crear las tablas desde una PC del equipo, sin
   guardar la URL en ningún archivo del repositorio:

   ```powershell
   cd backend
   $env:DATABASE_URL="mysql://avnadmin:contraseña@host:puerto/base_nueva?sslcert=/ruta/privada/ca.pem&sslaccept=strict"
   npx prisma db push
   ```

   Una variable ya definida en la terminal tiene prioridad sobre el `backend/.env` (el mismo
   mecanismo que usa `npm run test:db`), así que la base local no se toca. Cerrar esa terminal
   al terminar.
6. Preparar los datos iniciales que correspondan a la instancia nueva. La base publicada ya
   está cargada: **no ejecutar `demo-seed.sql` ni un reset sobre ella**. El SQL del repositorio
   es un recurso de instalación local; sus instrucciones están en el [README](../README.md).

### 6.3 Backend (Render)

1. En Render, **New → Web Service**, conectar el repositorio de GitHub, rama `main`, plan
   **Free**, con:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`

   En la práctica: Render propone `yarn` y `yarn start`; hay que reemplazarlos por los de npm
   (el proyecto usa `package-lock.json`).
2. Cargar las variables (sección 7). `CORS_ORIGINS` y `FRONTEND_URL` se completan en el paso
   6.5.
3. Opcional: en **Settings → Health Check Path**, poner `/api/database/health`, así Render
   avisa si el backend no llega a la base.
4. Esperar el primer deploy y probar `https://<backend>.onrender.com/api/database/health`:
   tiene que responder 200.

### 6.4 Frontend (Vercel)

1. En Vercel, importar el repositorio con **Root Directory `frontend`**. Detecta Vite solo:
   build `npm run build`, carpeta de salida `dist`.
   En la práctica: Vercel detecta las dos aplicaciones del monorepo y ofrece importarlas juntas
   ("multi-service project"). No va: en la fila `frontend` se elige **Import single
   project**, porque el backend está en Render.
2. Variable `VITE_API_BASE_URL=https://<backend>.onrender.com/api`. Vite la **copia dentro del
   build**: si se cambia, hay que volver a publicar el frontend para que tome efecto.
3. Elegir un nombre de proyecto claro (por ejemplo `chefcito`), que define la URL
   `https://chefcito.vercel.app` (o la que quede libre). En la práctica: `chefcito.vercel.app`
   estaba tomado y Vercel asignó `https://chefcito-gold.vercel.app`.

### 6.5 Cerrar el círculo

1. En Render: `CORS_ORIGINS=https://<frontend>` y `FRONTEND_URL=https://<frontend>`, sin barra
   al final, y guardar con **Save, rebuild, and deploy**. Las variables recién valen cuando el
   deploy nuevo está *live* (en el log, `Server listening`): si solo se guardan, el servidor
   sigue con las anteriores (**Manual Deploy → Deploy latest commit** lo resuelve).
2. Probar todo con la lista de la sección 9.

## 7. Variables de entorno

Ninguna de estas va en el repositorio: se cargan en el panel de cada servicio.

| Servicio | Variable | Valor | Secreta |
|---|---|---|:-:|
| Render | `DATABASE_URL` | URL de Aiven adaptada (paso 6.2.3) | Sí |
| Render | `JWT_SECRET` | Texto largo y aleatorio, **distinto** del de desarrollo | Sí |
| Render | `CORS_ORIGINS` | `https://<frontend>` | No |
| Render | `FRONTEND_URL` | `https://<frontend>` | No |
| Render | `CLOUDINARY_CLOUD_NAME` | Cloud name de Cloudinary | No |
| Render | `CLOUDINARY_API_KEY` | API Key de Cloudinary | No |
| Render | `CLOUDINARY_API_SECRET` | API Secret de Cloudinary | Sí |
| Render | `GEMINI_API_KEY` | Clave de Google AI Studio | Sí |
| Render | `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL` | Opcionales, los mismos valores que en `.env.example` | No |
| Render | `MERCADOPAGO_ACCESS_TOKEN` | Access Token **de prueba** de la cuenta vendedora | Sí |
| Render | `PORT` | No se carga: lo define Render | |
| Vercel | `VITE_API_BASE_URL` | `https://<backend>.onrender.com/api` | No |

No definir `NODE_ENV=production` en Render antes del build: npm saltearía las
`devDependencies`, entre ellas TypeScript, y `npm run build` fallaría.

## 8. Riesgos y cómo cubrirlos

| Riesgo | Qué pasa | Cómo se cubre |
|---|---|---|
| Contraseña de la base expuesta | Quien la tenga puede leer o borrar la base del deploy | No va en el repo ni en archivos. Si se compartió fuera del panel (por ejemplo en un chat), cambiarla en Aiven después de la defensa y actualizar `DATABASE_URL` en Render |
| Backend apagado por falta de uso (Render gratis) | El primer pedido después de 15 minutos sin uso tarda hasta 1 minuto | Avisarlo junto a las credenciales del formulario. Abrir la app unos minutos antes de la defensa y del video |
| Variables `CLOUDINARY_*` sin cargar en Render | Las fotos se guardan en el disco temporal de Render y desaparecen al reiniciar | Cargar las 3 variables. Comprobarlo con la lista de la sección 9 (el link de la foto tiene que ser de `res.cloudinary.com`) |
| Base apagada por falta de uso (Aiven gratis) | El backend responde error de base: `GET /api/database/health` falla | Revisar el mail de Aiven y encenderla desde el panel. Entrar a la app cada tanto hasta cerrar la nota |
| Rutas del frontend sin redirigir | Recargar o entrar directo a `/admin` da 404 | `frontend/vercel.json` (ya está): el Root Directory de Vercel tiene que ser `frontend` para que lo lea |
| CORS mal configurado | El frontend carga pero ningún dato: "error de conexión" | `CORS_ORIGINS` igual a la URL del frontend, con `https` y sin barra final. Las URLs de vista previa de Vercel son otras: probar siempre en la de producción |
| URL del backend con `http` | El navegador bloquea los pedidos desde una página `https` | Usar siempre la URL `https` de Render |
| `VITE_API_BASE_URL` cambiada sin volver a publicar | El frontend sigue llamando a la URL vieja | Redeploy del frontend después de cambiarla |
| Base con otra intercalación | El buscador distingue tildes y mayúsculas, o acentos rotos | Paso 6.2.4, antes de `prisma db push` |
| Actividad de los últimos siete días | El Top 10 depende de reseñas recientes y puede cambiar con el tiempo | Revisar el contenido antes de grabar y de defender; no reiniciar ni recargar la base para actualizar un ranking |
| Cuentas de evaluación documentadas | Quien tenga sus credenciales puede usar sus permisos | Reservarlas para la evaluación, conservar respaldos privados y evitar cambios innecesarios antes de presentar |
| Secretos subidos a GitHub | Cualquiera usa la clave de Gemini, sube fotos a la cuenta de Cloudinary o firma tokens | Solo en el panel de cada servicio; nunca un `.env` de producción en el repo |
| Cuota disponible de Gemini | El bot puede informar temporalmente que no está disponible | Revisar la cuota vigente y ensayar la consulta elegida antes de grabar |
| Cambios en los planes gratis | Un servicio cambia sus límites o deja de ser gratis | Confirmar los límites al crear las cuentas y mantenerlas activas hasta cerrar la nota (las instancias llegan hasta el 13/11, más la defensa) |

## 9. Lista de prueba después del deploy

Las pruebas iniciales del deploy se hicieron el 12/10/2026. En el cierre se comprobaron de
nuevo los accesos, búsqueda, detalle y persistencia de las imágenes; el **05/12/2026** pasó
el E2E de la aplicación publicada ([tests.md](tests.md)). La revisión de interfaz incluyó
anchos de 375, 768 y 1440 px, además de las correcciones de tarjetas en modo oscuro.

Resultados comprobados, con su alcance:

- [x] La landing muestra el top de recetas (pedido público al backend).
- [x] Login con `juanperez` y con `admindemo`; el admin entra a `/admin`.
- [x] Recargar la página estando en `/admin` y en el detalle de una receta: no da 404.
- [x] Buscar "fideos": aparecen resultados (los acentos se ven bien).
- [x] Inventario y donaciones cargan; ningún pedido falla ni hay errores en la consola.
- [x] Subir una foto de receta: su link es de `res.cloudinary.com`. Al borrar la receta, la
      foto se borra de Cloudinary (el link original puede verse un rato más por la caché de su
      CDN; con otro tamaño, `/w_3/...`, Cloudinary ya responde "Resource not found").
- [x] Las imágenes almacenadas en Cloudinary siguen disponibles después de reactivar Render.
- [x] Mercado Pago crea el link de pago con el token de prueba (`POST /api/donations/checkout`
      → 201).
- [x] Una donación pagada con el comprador de prueba de Mercado Pago: vuelve sola al sitio y
      queda completada (12/10, `juanperez` → `luciafernandez`, $1.000).
- [x] Chefcito Bot responde (una sola consulta, para no gastar la cuota) y usa el inventario.
- [x] La sesión se mantiene al recargar y el logout funciona.

La prueba completa de pago y la consulta al bot del 12/10 son evidencia histórica. Antes de
grabar, ensayar nuevamente esos servicios con sus cuentas de prueba y cuotas disponibles.
Un historial ya cargado no sustituye recorrer el checkout y verificar el pago confirmado.

## 10. Mantenimiento

- **Publicar cambios:** con Render y Vercel conectados a `main`, cada merge a `main` vuelve a
  publicar backend y frontend. Si un cambio toca `schema.prisma`, correr también
  `npx prisma db push` contra la base de Aiven (paso 6.2.5).
- **Qué publica cada push a `main`:** Vercel vuelve a compilar el frontend en cada push (1 o 2
  minutos, sin cortes: cambia a la versión nueva cuando está lista). Render solo vuelve a
  publicar el backend si el push cambia algo dentro de `backend/` (su Root Directory). La base
  nunca cambia con un push.
- **Conservar los datos publicados.** Grabar un video, ejecutar el E2E o publicar una versión
  del frontend no requiere reiniciar ni recargar MySQL. `demo-seed.sql` se utiliza para la
  instalación local. No ejecutar resets ni limpiar carpetas de Cloudinary sobre el despliegue.
- **Respaldos y cambios de esquema.** Antes de una modificación de la base publicada,
  respaldar esquema y datos, verificar su restauración en otra base y revisar el cambio que
  se aplicará. Las credenciales y los respaldos se mantienen en un almacenamiento privado.
- **Ranking semanal.** El Top 10 usa reseñas de los últimos siete días. Comprobarlo antes
  de presentar; la actividad reciente cambia naturalmente con la fecha.
- **Logs:** si algo falla, los paneles de Render y Vercel muestran la salida del build y del
  servidor. Los errores del backend responden siempre JSON sin detalles internos, así que el
  motivo real está en esos logs.

## 11. Cómo explicarlo en la defensa

- **¿Dónde corre cada parte?** Frontend estático en Vercel, backend Node en Render, MySQL en
  Aiven y las fotos en Cloudinary. Mercado Pago, Gemini y Cloudinary son servicios externos que
  llama solo el backend. Todo con planes gratis.
- **¿Cómo se configura cada ambiente?** Con variables de entorno: `.env` en desarrollo,
  `.env.test` para el test de integración y las variables del panel en producción. El código es
  el mismo en los tres.
- **¿Por qué Cloudinary?** Porque el disco del backend en Render gratis se borra en cada
  reinicio. Las fotos se suben a Cloudinary y en la base se guarda el link; si no hay
  credenciales (en local), se guardan en el disco como antes.
- **¿Cómo sabe Cloudinary que el pedido es nuestro?** Cada pedido lleva una firma SHA-1 hecha
  con el `API Secret`, que nunca sale del backend.
- **¿Por qué tarda el primer ingreso?** Render gratis apaga el backend tras 15 minutos sin uso
  y lo vuelve a encender con el primer pedido.
- **¿Por qué hace falta CORS?** Frontend y backend están en dominios distintos. CORS define
  qué orígenes pueden leer las respuestas desde un navegador; no sustituye al login ni a
  la autorización por rol, que se verifican en la API.
- **¿Por qué la regla de redirección del frontend?** Porque las rutas las maneja React Router en
  el navegador: el hosting tiene que devolver siempre `index.html`.

## 12. Links y credenciales

| | Link |
|---|---|
| Aplicación (frontend) | https://chefcito-gold.vercel.app |
| API (backend) | https://chefcito-api.onrender.com/api (estado: [`/api/database/health`](https://chefcito-api.onrender.com/api/database/health)) |

El primer ingreso después de un rato sin uso puede tardar hasta 1 minuto (el backend se
enciende); después responde normal.

Usuarios de acceso a la aplicación publicada:

| Usuario | Contraseña | Rol | Para qué |
|---|---|---|---|
| `admindemo` | `123456` | Administrador | Panel de administración |
| `juanperez` | `123456` | Usuario | El más completo: inventario, seguidos y donaciones recibidas y realizadas |

Donaciones: usan Mercado Pago en modo prueba, sin dinero real (se probó una pagada el 12/10).
Para pagar hay que iniciar sesión en Mercado Pago con un usuario comprador de prueba. Por
seguridad, sus credenciales **no se publican en el repositorio**: el equipo muestra una donación
en la defensa o se las pasa a los profesores si las piden. Las
[tarjetas de prueba](https://www.mercadopago.com.ar/developers/es/docs/checkout-pro/additional-content/your-integrations/test/cards)
son públicas: el titular `APRO` aprueba el pago y `OTHE` lo rechaza.
