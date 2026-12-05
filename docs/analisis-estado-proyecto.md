# Estado de la entrega final

Actualizado el **05/12/2026**. Defensa prevista: **14/12/2026**.

Este documento distingue lo implementado de lo que queda por entregar. La propuesta y sus
PRs están en [proposal.md](proposal.md); las instrucciones de ejecución, en el
[README principal](../README.md).

## Sistema y requisitos

| Requisito | Estado | Evidencia |
|---|---|---|
| Backend y frontend independientes, comunicados por REST | Implementado | Express + TypeScript y React + Vite |
| Persistencia externa mediante ORM y arquitectura en capas | Implementado | MySQL + Prisma; routers, middlewares, controllers, services y repositories |
| Validaciones y errores informados al usuario | Implementado | express-validator, errores JSON y componentes de error del frontend |
| Login y dos niveles de acceso | Implementado y probado | Usuario y administrador; autorización en API y rutas del frontend |
| CRUDs, listados con filtros y detalle | Implementados | Alcance de [proposal.md](proposal.md) y endpoints de [api.md](api.md) |
| Un CU por integrante y al menos dos relacionados | Implementado | Publicar, consultar según inventario, reseñar y donar a creadores |
| Frontend mobile-first, servicios y modelos | Implementado | React, SASS y breakpoints SM, MD y LG |
| Tests del backend | Aprobados | 30 casos unitarios y 10 de integración: **40 aprobados, sin omitidos** |
| Test de componente y E2E | Aprobados | 4 casos de `ErrorState` y 1 recorrido E2E contra la aplicación publicada |
| Ambientes separados | Configurados | Desarrollo, MySQL de test aparte y variables de producción |
| Deploy y credenciales | Disponibles | [Aplicación](https://chefcito-gold.vercel.app) y [accesos](deploy.md#12-links-y-credenciales) |
| Acceso al repositorio y canal de correcciones | Disponible | Repositorio público con [Issues habilitados](https://github.com/stefanoguerrina/tp-chefcito/issues) |
| Seguimiento docente y condiciones administrativas | Confirmados por el equipo | Coordinación ya realizada |

La ejecución de los tests, los comandos para repetirla y sus resultados están en
[tests.md](tests.md). La última corrección de las tarjetas está integrada en `main` y publicada.
Los cambios de documentación y tests de este cierre deben integrarse antes de entregar sus
enlaces definitivos.

## Entregables

| Entregable | Estado |
|---|---|
| Propuesta, tecnologías, DER y links a PRs | Actualizados hasta el #43 y los commits posteriores identificados |
| README de instalación e índice de documentación | Actualizados |
| Documentación de la API | Disponible y coherente con los accesos y el comportamiento de guardados |
| Metodología, tracking y avance | Actualizados a partir de hechos e historial verificable |
| Evidencia de tests automáticos | Actualizada al 05/12/2026 |
| Links del despliegue y cuentas de usuario/administrador | Publicados en [deploy.md](deploy.md#12-links-y-credenciales) |
| Video de funcionamiento | **Pendiente de grabación y publicación**, al terminar este cierre |
| Formulario final | Completar con los enlaces definitivos y el video |

No se realizaron reuniones formales adicionales de cierre. [minutas.md](minutas.md) conserva
el avance real y las devoluciones recibidas; no se agregan reuniones ni asistentes ficticios.
La guía de estudio se mantiene para la preparación de la defensa.

## Orden para finalizar

1. Revisar e integrar la documentación y los tests de cierre a la versión que se entregará.
2. Ensayar los cuatro CU en la aplicación publicada, especialmente la donación con el
   comprador de prueba de Mercado Pago. Los accesos de ese comprador se comparten por un
   canal privado, nunca en el repositorio.
3. Grabar y publicar el video, verificar que el docente pueda verlo e incorporar su enlace
   en [la propuesta](proposal.md#video-de-funcionamiento).
4. Completar el formulario con todos los integrantes, enlaces y contacto de Telegram.
5. Atender durante la semana las correcciones mandatorias que indiquen los docentes.

El formulario solicita al menos una semana de anticipación: para una defensa el 14/12,
la referencia es el **07/12/2026**, según el horario coordinado con el docente.

## Comprobación antes del video y la defensa

- Abrir la aplicación con anticipación para que Render esté activo.
- Comprobar ambos accesos y las recetas necesarias para el recorrido.
- Revisar el Top 10 y los datos que dependen de los últimos siete días. Es un cálculo sobre
  actividad reciente, por lo que puede cambiar entre la grabación y la defensa.
- Preparar la imagen de la receta que se va a crear y el comprador de prueba de Mercado Pago.
- Conservar los datos existentes: grabar o publicar código no requiere reiniciar ni recargar
  la base. [demo-seed.sql](demo-seed.sql) es un recurso de instalación local, no de mantenimiento
  de la base publicada.
- Verificar que video, propuesta, modelo y documentación sean accesibles sin solicitar permisos.

La falta de webhook de Mercado Pago no impide el CU actual: la aplicación consulta el estado
del pago y mantiene su historial. Un webhook queda como mejora voluntaria.
