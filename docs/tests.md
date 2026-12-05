# Tests automatizados

Ejecución de cierre: **05/12/2026**, en Windows con Node.js 24. Herramientas: Vitest 5,
Supertest, Testing Library con jsdom y Playwright con Chromium.

## Relación con los requisitos de la cátedra

| Requisito para aprobación | Cobertura |
|---|---|
| Backend: un test automatizado por integrante (cuatro integrantes) | Cinco suites unitarias, con 30 casos de negocio |
| Backend: al menos un test de integración | Una suite de 10 casos con Supertest, incluidos registro, login, persistencia y autorización real |
| Frontend: al menos un test unitario de componente | `ErrorState`, con cuatro casos de entrada y eventos |
| Frontend: al menos un test end-to-end | Login → búsqueda → detalle de Fideos con tuco en Chromium |
| Ambientes separados | MySQL de test independiente y E2E local o contra un despliegue explícito |

## Qué prueba cada archivo

| Archivo | Tipo | Casos | Comportamiento |
|---|---|---:|---|
| [donationService.test.ts](../backend/src/features/donation/services/donationService.test.ts) | Unitario | 8 | Estado de pagos, totales de donaciones completadas y ranking de donantes |
| [recipeNutritionService.test.ts](../backend/src/features/recipe/services/recipeNutritionService.test.ts) | Unitario | 6 | Aportes de ingredientes y valores por porción; cantidades o unidades incompatibles |
| [pantryMatchService.test.ts](../backend/src/features/search/services/pantryMatchService.test.ts) | Unitario | 6 | Ingredientes faltantes o insuficientes y orden de recetas según la despensa |
| [reviewService.test.ts](../backend/src/features/review/services/reviewService.test.ts) | Unitario con mocks | 4 | Reseña válida, receta propia, reseña duplicada y receta inexistente |
| [userRecipeService.test.ts](../backend/src/features/userRecipe/services/userRecipeService.test.ts) | Unitario con mocks | 6 | Desguardar conserva las reseñas; un vínculo no guardado no aparece como guardado y puede reutilizarse |
| [app.integration.test.ts](../backend/src/app.integration.test.ts) | Integración | 10 | Errores JSON, validaciones, registro, login, perfil, duplicados, contraseña incorrecta y autorización de usuario/admin |
| [ErrorState.test.jsx](../frontend/src/core/components/ErrorState.test.jsx) | Componente | 4 | Título, mensaje y evento `onRetry`; ausencia del botón si no hay acción |
| [login-search-recipe.spec.js](../frontend/e2e/login-search-recipe.spec.js) | E2E | 1 | Un usuario inicia sesión, busca una receta y ve su título y primer paso desde la API |

Los unitarios de negocio usan funciones puras o repositorios simulados. La integración usa
pedidos HTTP a la app de Express real, pasando por sus rutas, middlewares, controllers,
services y repositorios. Su bloque con base de datos también verifica que un usuario común
recibe **403** en administración y que un administrador autenticado recibe **200**.

## Ambientes y preparación

| Prueba | Configuración | Base |
|---|---|---|
| Unitarios y componente | Configuración de Vitest de cada paquete | No consultan MySQL |
| Integración con persistencia | `backend/.env.test`, a partir de `.env.test.example` | `chefcito_test`, separada de desarrollo y producción |
| E2E local | `backend/.env` y `frontend/.env` | Desarrollo local con las cuentas y receta documentadas |
| E2E publicado | Variable de terminal `E2E_BASE_URL` | Despliegue indicado; el recorrido solo consulta datos |

`backend/vitest.config.mts` carga las variables de `.env.test` antes de importar la app.
El bloque de integración crea usuarios con identificadores únicos, prepara el permiso del
administrador solo en la base de test y elimina los usuarios creados al terminar.

Sin `.env.test`, se omiten los cinco casos que necesitan MySQL. Esa ejecución parcial no
sustituye la prueba de integración para la entrega. La evidencia de abajo incluye esos cinco
casos y **no tiene tests omitidos**.

## Cómo repetir las pruebas

### Backend

Preparar una sola vez `backend/.env.test` desde `.env.test.example`, con la conexión a una
base exclusiva de test. Comprobar el nombre antes de ejecutar:

```bash
cd backend
npm run test:db
npm test -- --reporter=verbose
```

`test:db` crea las tablas de esa base mediante Prisma; no debe apuntar al despliegue. En
PowerShell, si la política impide ejecutar `npm.ps1`, usar `npm.cmd`.

### Componente del frontend

```bash
cd frontend
npm test -- --reporter=verbose
```

### E2E local

La instalación local necesita `juanperez / 123456` y la receta **Fideos con tuco** con sus
pasos, disponibles en [demo-seed.sql](demo-seed.sql). No volver a cargar ese SQL sobre una
base con datos para ejecutar un test.

```bash
cd frontend
npx playwright install chromium
npm run test:e2e
```

Playwright levanta el backend en `localhost:3000` y el frontend en `localhost:5173` si todavía
no están ejecutándose.

### El mismo E2E contra la aplicación publicada

Desde `frontend/`, en PowerShell:

```powershell
$env:E2E_BASE_URL='https://chefcito-gold.vercel.app'
npm.cmd run test:e2e
Remove-Item Env:E2E_BASE_URL
```

Con `E2E_BASE_URL`, Playwright usa ese sitio y no levanta servidores locales. El test no
crea, modifica ni elimina registros. Se amplían los tiempos de espera para contemplar el
arranque del backend de Render tras un período sin uso.

El reporte se genera en `frontend/playwright-report/` y se abre desde `frontend/` con
`npx playwright show-report`. Las capturas y trazas de un fallo quedan en
`frontend/test-results/`. Ambas carpetas están ignoradas por Git; la evidencia seleccionada
para la entrega se conserva en este documento y en `docs/img/`.

## Evidencia de la ejecución del 05/12/2026

### Backend

Comando: `npm.cmd test -- --reporter=verbose`, desde `backend/`, con MySQL de test local.

```text
✓ userRecipeService.test.ts > desguarda sin eliminar el vínculo cuando tiene reseñas
✓ userRecipeService.test.ts > vuelve a guardar reutilizando el vínculo de la reseña
✓ app.integration.test.ts > un usuario común no puede acceder al resumen administrativo (403)
✓ app.integration.test.ts > un administrador recibe su nivel en el login y puede acceder al resumen

Test Files  6 passed (6)
     Tests  40 passed (40)
  Duration  16.91s
```

El resumen corresponde a la ejecución completa; las primeras líneas seleccionan la regresión
de guardados y los dos niveles de acceso. Se ejecutaron los 30 unitarios y los 10 de integración.

### Componente

Comando: `npm.cmd test -- --reporter=verbose`, desde `frontend/`.

```text
✓ ErrorState > muestra el título por defecto y el mensaje de error que recibe
✓ ErrorState > muestra un título propio si se lo pasan
✓ ErrorState > al tocar "Reintentar" llama a onRetry (output property)
✓ ErrorState > sin onRetry no muestra el botón

Test Files  1 passed (1)
     Tests  4 passed (4)
  Duration  31.51s
```

### End-to-end publicado

Comando: `npm.cmd run test:e2e`, con `E2E_BASE_URL=https://chefcito-gold.vercel.app`.

```text
Running 1 test using 1 worker

ok 1 [chromium] › e2e/login-search-recipe.spec.js:9:1
  › iniciar sesión, buscar una receta y abrir su detalle (12.5s)

1 passed (13.8s)
```

![Reporte de Playwright de la ejecución final: un test aprobado en Chromium](img/playwright-report.png)

## Comprobaciones adicionales de cierre

| Paquete | Comando | Resultado |
|---|---|---|
| Backend | `npm.cmd run build` | Aprobado: generación de Prisma Client y compilación TypeScript |
| Frontend | `npm.cmd run lint` | Aprobado |
| Frontend | `npm.cmd run build` | Aprobado: build de producción de Vite |
