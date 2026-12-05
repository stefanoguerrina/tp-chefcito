# Chefcito — Frontend

Aplicación web de Chefcito, hecha con **React 19 + Vite**. Se comunica con el backend
(`../backend`) mediante su API REST.

## Requisitos

- Node.js 22 o superior (con npm).
- El backend de Chefcito corriendo (ver [`../backend/README.md`](../backend/README.md)).

## Instalación y ejecución

```bash
cd frontend
npm install
```

Copiar [`.env.example`](.env.example) como `.env` en `frontend/`. Ya trae la URL de la API del
backend en local:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

Levantar el servidor de desarrollo:

```bash
npm run dev
```

La app queda disponible en `http://localhost:5173`.

### Scripts disponibles

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga automática |
| `npm run build` | Build de producción en `dist/` |
| `npm run preview` | Sirve el build de producción para probarlo |
| `npm run lint` | Revisa el código con ESLint |
| `npm test` | Test de componente con Vitest + Testing Library (`src/**/*.test.jsx`) |
| `npm run test:e2e` | Test end-to-end con Playwright (`e2e/`). La primera vez: `npx playwright install chromium` |

## Stack

| Tema | Tecnología |
|---|---|
| Framework | React 19 (componentes funcionales + hooks) |
| Build / dev server | Vite |
| Rutas | React Router (`react-router-dom`) |
| Estado compartido | Context API + `useReducer` (sesión en `src/app/AuthContext.jsx`) |
| Estilos | SASS, mobile-first, breakpoints SM (576px), MD (768px) y LG (1024px) |
| Estado del usuario | `CurrentUserContext`: nombre y fotos del usuario logueado, compartidos por la sidebar y el perfil |

## Estructura

```
src/
├── app/                # App.jsx (rutas), AuthContext (sesión), CurrentUserContext (datos del
│                       # usuario logueado, pedidos una vez) y ProtectedRoute (acceso por rol)
├── core/components/    # Componentes reutilizables: modales, cards, ErrorState, etc.
├── core/hooks/         # Hooks reutilizables
├── shared/             # Configuración y utilidades (apiFetch, ApiError, imágenes)
├── styles/abstracts/   # Variables SASS (colores, espaciados, tipografía) y breakpoints
└── features/<feature>/ # Una carpeta por funcionalidad:
    ├── pages/          #   páginas (una por ruta)
    ├── components/     #   componentes de la feature
    ├── hooks/          #   estado y lógica de la feature
    ├── services/       #   llamadas HTTP al backend
    ├── models/         #   mapeo de los datos de la API
    └── styles/         #   estilos SASS de la feature
```

## Rutas y niveles de acceso

| Ruta | Acceso |
|---|---|
| `/bienvenida` | Visitantes sin sesión (landing, login y registro) |
| `/` | Inicio del usuario: recetas y reseñas de amigos (a quienes seguís) y Top 10 de la semana |
| `/recetas/:id` | Detalle de una receta con sus reseñas |
| `/mis-recetas`, `/mis-recetas/nueva`, `/mis-recetas/:id/editar` | Listado y editor de recetas propias |
| `/perfil`, `/usuarios/:id` | Perfil propio y perfil de otro usuario |
| `/inventario` | Ingredientes disponibles del usuario |
| `/guardadas` | Recetas guardadas |
| `/donaciones` (`?tipo=realizadas`) | Donaciones recibidas y realizadas: totales, top 5 y actividad |
| `/buscar?q=`, `/buscar/recetas`, `/buscar/categorias`, `/buscar/usuarios` | Buscador y listados con filtros (los filtros van en la URL) |
| `/admin/:seccion?` | Panel de administración (solo rol administrador) |

Las rutas de usuario y de administrador están protegidas por `ProtectedRoute`: sin sesión
se redirige a `/bienvenida`, y un usuario sin el rol necesario vuelve a su propio inicio.

## Manejo de errores

Todas las llamadas al backend pasan por `shared/utils/apiFetch.js`, que convierte
cualquier falla en un `ApiError` con un mensaje para el usuario (incluye los errores
de validación del backend, la falta de conexión y la sesión vencida). En la interfaz:

- **Error de un campo de formulario** → mensaje debajo del campo y borde rojo (`FieldError`
  de `core/components`). Los campos obligatorios llevan un `*` rojo en el label
  (`RequiredMark`) y el formulario aclara "Los campos marcados con * son obligatorios"
  (`RequiredFieldsNote`); los que no tienen `*` son opcionales. La validación se hace antes
  de enviar, y si el backend rechaza un campo (ej. usuario o email repetido), su error también
  va debajo de ese campo.
- **Falla de una acción** (guardar, borrar) → modal de aviso (`AlertModal`).
- **Falla al cargar una sección** → `ErrorState` con botón "Reintentar".
- **Acciones destructivas** → confirmación con `ConfirmModal`.

## Imágenes de recetas

La foto de portada se comprime en el navegador (WebP, máximo 1280px) antes de subirse
al backend, que la guarda en Cloudinary (en el deploy) o en disco (en local). En la base de
datos solo se guarda el link o la ruta, no la imagen, y `resolveImageUrl`
(`shared/utils/imageUrl.js`) arma la URL completa. La API también admite URLs externas para
las imágenes.

## Deploy

Publicado en Vercel (https://chefcito-gold.vercel.app), con `VITE_API_BASE_URL` apuntando al
backend en Render. `vercel.json` manda todas las rutas a `index.html` para que React Router
las resuelva. Cada push a `main` lo vuelve a publicar. Ver
[docs/deploy.md](../docs/deploy.md).

## Tests de entrega

```bash
npm test
npx playwright install chromium
npm run test:e2e
```

El último comando usa los servidores locales y los datos de instalación documentados en el
[README principal](../README.md). Para usar la aplicación publicada desde PowerShell:

```powershell
$env:E2E_BASE_URL='https://chefcito-gold.vercel.app'
npm.cmd run test:e2e
Remove-Item Env:E2E_BASE_URL
```

Con esa variable no se levantan servidores locales. El E2E solo consulta datos: inicia sesión,
busca Fideos con tuco y abre el detalle. La ejecución del 05/12/2026 aprobó los **4 tests de
componente y 1 E2E publicado**. Evidencia y reporte en [docs/tests.md](../docs/tests.md).
