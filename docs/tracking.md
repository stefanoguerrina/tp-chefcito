# Tracking de tareas, bugs e issues

Seguimiento de las tareas de cada fase (ver [metodologia.md](metodologia.md)), los bugs
corregidos y los pendientes. "Asignada a" es el reparto inicial de la fase; "PR" indica quién
la terminó integrando.

Estados: **Hecha**, **En curso**, **Pendiente**.

Actualización de cierre: **05/12/2026**, para la defensa del **14/12/2026**.

## Fase 1: Infraestructura y base de datos

| Tarea | Descripción | Asignada a | Estado | PR |
|---|---|---|---|---|
| T-1.1 | Repositorio monorepo y ramas `main` y `develop` | Stéfano | Hecha | Commits iniciales en `main` (06/07) |
| T-1.2 | Esquema de la base de datos y conexión desde Node | Elías | Hecha | [#2](https://github.com/stefanoguerrina/tp-chefcito/pull/2) (Elías) |
| T-1.3 | Login y registro en backend, sesión con token en frontend | Juan | Hecha | [#3](https://github.com/stefanoguerrina/tp-chefcito/pull/3) (Juan, frontend), [#4](https://github.com/stefanoguerrina/tp-chefcito/pull/4) (Stéfano, backend) |
| T-1.4 | Routers base de Express y estructura de carpetas de React | Gastón | Hecha | [#1](https://github.com/stefanoguerrina/tp-chefcito/pull/1) (Gastón) |

## Fase 2: Entidades base

| Tarea | Descripción | Asignada a | Estado | PR |
|---|---|---|---|---|
| T-2.1 | CRUD Usuario (perfil, baja lógica, roles) | Stéfano | Hecha | [#5](https://github.com/stefanoguerrina/tp-chefcito/pull/5), [#6](https://github.com/stefanoguerrina/tp-chefcito/pull/6) (Stéfano) |
| T-2.2 | CRUD Categoría-Ingrediente, Ingrediente y Valor nutricional | Elías | Hecha | [#7](https://github.com/stefanoguerrina/tp-chefcito/pull/7) (Elías) |
| T-2.3 | CRUD Categoría-Receta | Juan | Hecha | Commit `a1babf4` directo en `develop` (Juan, 02/09) |
| T-2.4 | Layout, navegación, sidebar y estilos globales | Gastón | Hecha | Commit `16efc7f` directo en `develop` (Juan, 02/09), [#15](https://github.com/stefanoguerrina/tp-chefcito/pull/15), [#18](https://github.com/stefanoguerrina/tp-chefcito/pull/18) (Stéfano) |

## Fase 3: Núcleo del negocio

| Tarea | Descripción | Asignada a | Estado | PR |
|---|---|---|---|---|
| T-3.1 | CRUD Receta con categorías y creador | Stéfano | Hecha | [#8](https://github.com/stefanoguerrina/tp-chefcito/pull/8) (Elías) |
| T-3.2 | Ingredientes y pasos de la receta | Elías | Hecha | [#8](https://github.com/stefanoguerrina/tp-chefcito/pull/8) (Elías), [#18](https://github.com/stefanoguerrina/tp-chefcito/pull/18) (Stéfano, editor por secciones) |
| T-3.3 | Subida de imágenes | Juan | Hecha | [#8](https://github.com/stefanoguerrina/tp-chefcito/pull/8) (Elías), [#17](https://github.com/stefanoguerrina/tp-chefcito/pull/17) (Stéfano, archivos en el servidor) |
| T-3.4 | CRUD Valoración (reseñas y promedio) | Gastón | Hecha | [#10](https://github.com/stefanoguerrina/tp-chefcito/pull/10) (Stéfano) |
| Extra | CRUD Rol y asignación de roles | Gastón | Hecha | [#9](https://github.com/stefanoguerrina/tp-chefcito/pull/9) (Gastón) |

## Fase 4: Lógica avanzada

| Tarea | Descripción | Asignada a | Estado | PR |
|---|---|---|---|---|
| T-4.1 | CRUD Inventario | Stéfano | Hecha | [#11](https://github.com/stefanoguerrina/tp-chefcito/pull/11) (Stéfano) |
| T-4.2 | Recetas según el inventario | Elías | Hecha | [#19](https://github.com/stefanoguerrina/tp-chefcito/pull/19) (Stéfano) |
| T-4.3 | Donaciones con pago | Juan | Hecha | [#27](https://github.com/stefanoguerrina/tp-chefcito/pull/27) (Gastón), [#28](https://github.com/stefanoguerrina/tp-chefcito/pull/28) (Juan, historial) |
| T-4.4 | Listados con filtros (tiempo, valoración, necesidades nutricionales) y recetas guardadas | Gastón | Hecha | [#12](https://github.com/stefanoguerrina/tp-chefcito/pull/12), [#13](https://github.com/stefanoguerrina/tp-chefcito/pull/13) (Gastón), [#19](https://github.com/stefanoguerrina/tp-chefcito/pull/19), [#26](https://github.com/stefanoguerrina/tp-chefcito/pull/26) (Stéfano) |
| Extra | Panel de administración | Stéfano | Hecha | [#15](https://github.com/stefanoguerrina/tp-chefcito/pull/15), [#24](https://github.com/stefanoguerrina/tp-chefcito/pull/24) (Stéfano) |
| Extra | Perfil, inicio y landing | Juan | Hecha | [#14](https://github.com/stefanoguerrina/tp-chefcito/pull/14), [#25](https://github.com/stefanoguerrina/tp-chefcito/pull/25) (Juan) |
| Extra | Seguir usuarios e inicio con amigos y Top 10 semanal | Stéfano | Hecha | [#22](https://github.com/stefanoguerrina/tp-chefcito/pull/22) (Stéfano) |

## Fase 5: IA y cierre

| Tarea | Descripción | Asignada a | Estado | PR |
|---|---|---|---|---|
| T-5.1 | Integración con Gemini en el backend | Stéfano | Hecha | [#21](https://github.com/stefanoguerrina/tp-chefcito/pull/21) (Gastón) |
| T-5.2 | Chat en el frontend | Elías | Hecha | [#21](https://github.com/stefanoguerrina/tp-chefcito/pull/21) (Gastón) |
| T-5.3 | QA y corrección de errores del frontend; cierre del recorrido documentado y ajuste de categorías de las tarjetas | Juan | Hecha | [#16](https://github.com/stefanoguerrina/tp-chefcito/pull/16), [#29](https://github.com/stefanoguerrina/tp-chefcito/pull/29) (Stéfano), [#28](https://github.com/stefanoguerrina/tp-chefcito/pull/28) (Juan), [#40](https://github.com/stefanoguerrina/tp-chefcito/pull/40), commit `a6321df` |
| T-5.4 | Optimización de consultas y manejo de errores del backend | Gastón | Hecha | [#23](https://github.com/stefanoguerrina/tp-chefcito/pull/23), [#29](https://github.com/stefanoguerrina/tp-chefcito/pull/29), [#31](https://github.com/stefanoguerrina/tp-chefcito/pull/31) (Stéfano) |

## Fase 6: Entrega final

| Tarea | Descripción | Asignada a | Estado |
|---|---|---|---|
| T-6.1 | Backend: cinco suites unitarias y una de integración; 40 casos aprobados el 05/12, con MySQL de test aparte y permisos de ambos niveles comprobados ([tests.md](tests.md)) | Todos | Hecha |
| T-6.2 | Frontend: cuatro casos de componente y un E2E aprobado contra la aplicación publicada el 05/12 ([tests.md](tests.md)) | Juan, Gastón | Hecha |
| T-6.3 | Documentación de entrega: README, API, propuesta hasta #43 y commits posteriores, metodología, tracking, avance y evidencia actualizada | Stéfano | Hecha |
| T-6.4 | Deploy en Render, Vercel, Aiven y Cloudinary; accesos publicados y E2E verificado el 05/12 ([deploy.md](deploy.md)) | Gastón | Hecha |
| T-6.5 | Video de la aplicación grabado y publicado ([enlace en la documentación](README.md)) | Juan | Hecha |
| T-6.6 | Publicar la actualización de enlaces y completar el formulario con el video y todos los enlaces definitivos | Stéfano | En curso |
| T-6.7 | Repositorio público y canal de revisión docente: Issues habilitados y verificados el 05/12 | Stéfano | Hecha |

## Bugs corregidos

| Bug | Corrección | PR |
|---|---|---|
| Consultas repetidas por cada elemento de un listado (N+1) | El backend devuelve la valoración y los conteos dentro del listado | [#23](https://github.com/stefanoguerrina/tp-chefcito/pull/23) |
| Acentos rotos al cargar los datos de prueba desde un cliente en latin1 | `SET NAMES utf8mb4` al inicio de `demo-seed.sql` | [#23](https://github.com/stefanoguerrina/tp-chefcito/pull/23) |
| Formularios sin indicar el campo con error | Validación antes de enviar y error debajo de cada campo | [#23](https://github.com/stefanoguerrina/tp-chefcito/pull/23) |
| Chefcito Bot fallaba siempre por tardar más de 30 segundos | Razonamiento del modelo al mínimo y reintento con un modelo de respaldo | [#24](https://github.com/stefanoguerrina/tp-chefcito/pull/24) |
| Rutas inexistentes y JSON mal formado respondían HTML con el stack trace | Middleware final que responde siempre JSON (404, 400, 413, 500) | [#28](https://github.com/stefanoguerrina/tp-chefcito/pull/28) |
| Listados vacíos respondían 404 | Responden `200 []` | [#28](https://github.com/stefanoguerrina/tp-chefcito/pull/28) |
| Validaciones duplicadas en los controllers | Una sola validación en el middleware de cada ruta | [#28](https://github.com/stefanoguerrina/tp-chefcito/pull/28) |
| Páginas sin indicador mientras cargaban datos | Estado de carga en todas las secciones y aviso global para pedidos lentos | [#28](https://github.com/stefanoguerrina/tp-chefcito/pull/28), [#29](https://github.com/stefanoguerrina/tp-chefcito/pull/29) |
| El panel de administración volvía a cargar todo al cambiar de sección | Las secciones abiertas quedan montadas y se actualizan en segundo plano | [#29](https://github.com/stefanoguerrina/tp-chefcito/pull/29) |
| En una base vacía, el primer registro creaba el rol "Usuario" con el id 1 (el de administrador) y todo usuario nuevo quedaba como admin | Al registrar, primero se crea el rol "Admin" con id 1 si no existe | [#34](https://github.com/stefanoguerrina/tp-chefcito/pull/34) |
| Las fotos subidas se perdían en el deploy, porque el disco de Render gratis se borra en cada reinicio | Las fotos se suben a Cloudinary cuando están sus variables (en local, al disco como antes) | [#36](https://github.com/stefanoguerrina/tp-chefcito/pull/36) |
| En celular la landing no mostraba "Iniciar sesión" (solo "Registrarse"), y entre 768 y 1024 px el buscador de la barra tapaba el logo | En celular el logo queda solo con el gorro y se ven los dos botones; el buscador aparece desde 1024 px y nunca achica el logo | [#38](https://github.com/stefanoguerrina/tp-chefcito/pull/38) |
| En celular, el primer toque en un campo del login no abría el teclado, y en iPhone tocar cualquier campo hacía zoom | Los campos del login se habilitan al tocarlos (antes de tomar el foco) y en pantallas táctiles todos los campos tienen letra de 16 px; sin zoom por doble toque | [#40](https://github.com/stefanoguerrina/tp-chefcito/pull/40) |
| Con un modal abierto se podía seguir scrolleando la página de atrás (celular y compu) | Con cualquier modal abierto (o el menú del celular) la página no scrollea; los modales que no entran en la pantalla scrollean por dentro | [#40](https://github.com/stefanoguerrina/tp-chefcito/pull/40) |
| En el registro desde el celular, el calendario podía abrirse fuera de la vista, empezaba en el año actual y dejaba elegir fechas futuras | El calendario se dibuja sobre toda la página, la lista de años abre en el año elegido y los días futuros no se pueden elegir | [#40](https://github.com/stefanoguerrina/tp-chefcito/pull/40) |
| "Mis recetas" y "Donaciones" se salían de la pantalla en celulares angostos, y el navegador achicaba la página | Grillas que se adaptan al ancho (sin desbordes de 320 a 390 px) | [#40](https://github.com/stefanoguerrina/tp-chefcito/pull/40) |
| Auditoría de seguridad: el frontend respondía `Access-Control-Allow-Origin: *` (CORS permisivo, OWASP A05), por defecto de Vercel | `frontend/vercel.json` limita esa cabecera al dominio del frontend; la API ya estaba restringida con `CORS_ORIGINS` | [#40](https://github.com/stefanoguerrina/tp-chefcito/pull/40) |
| Desguardar borraba las reseñas que dependían de `userrecipe` | Se conserva el vínculo con `isSaved: false` cuando tiene reseñas; regresión automatizada en `userRecipeService.test.ts` | [#42](https://github.com/stefanoguerrina/tp-chefcito/pull/42), [#43](https://github.com/stefanoguerrina/tp-chefcito/pull/43) |
| Varias categorías sobre la foto ocupaban demasiadas filas | Una categoría y contador circular `+N`, con los nombres restantes al pasar el mouse | [`a6321df`](https://github.com/stefanoguerrina/tp-chefcito/commit/a6321df) |

## Revisión docente y mejoras voluntarias

Los docentes pueden registrar sus correcciones en los [Issues del repositorio](https://github.com/stefanoguerrina/tp-chefcito/issues).
Las correcciones mandatorias que indiquen durante la revisión se atienden antes de la aprobación.

| Mejora voluntaria | Detalle |
|---|---|
| Webhook de Mercado Pago | El CU actual confirma el pago consultando a Mercado Pago. Un webhook complementaría ese mecanismo, pero no es un faltante del alcance entregado |

El video de T-6.5 está grabado y publicado. T-6.6 registra el cierre del formulario y la
publicación de los enlaces definitivos. El avance real se registra en
[minutas.md](minutas.md).
