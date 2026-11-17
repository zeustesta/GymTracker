# Reglas de negocio

Resumen de las reglas que no son obvias desde la pantalla. El detalle está en los comentarios del código indicado en cada sección.

## Alumnos y planes

- Un alumno tiene **un plan actual**: la asignación abierta (sin fecha de fin). Cambiar de plan cierra la asignación anterior, así queda el historial. (`src/lib/alumno.ts`)
- Un alumno con pagos registrados no se puede eliminar: se desactiva. Los inactivos no aparecen en vencimientos ni en los combos de alta.
- Los planes no se eliminan: se desactivan.
- **Precios por vigencia**: un precio nuevo no pisa el anterior; se agrega con su fecha de vigencia. El precio de un plan a una fecha es el último cuya vigencia ya llegó, así los pagos viejos conservan su historia. (`src/lib/plan.ts`)

## Pagos y períodos

- Cada cuota cubre **30 días** desde el inicio del período. (`src/lib/pago.ts`)
- **Encadenado**: si el alumno paga antes de que venza la cuota anterior, el período nuevo arranca cuando termina el anterior (no pierde días). Si paga atrasado o es su primer pago, arranca el día del pago.
- La fecha de un pago no puede ser futura ni anterior al último pago vigente del alumno.
- **Modificación**: se pueden cambiar monto, medio y fecha. El alumno y el plan no cambian (para eso se anula y se carga de nuevo). La fecha solo se cambia en el último pago vigente del alumno, y recalcula el período.
- El formulario precarga el plan del alumno, el precio vigente y el período que cubriría el pago (`api/pagos/sugerencia`).

## Anulación de pagos

- Es **lógica**: el pago queda guardado con la fecha, el usuario y el motivo (obligatorio). No se puede deshacer.
- Solo se anula el **último pago vigente** del alumno, para no dejar huecos en los períodos.
- Vencimientos e ingresos ignoran los pagos anulados: el alumno vuelve al estado de su pago anterior y el monto deja de sumar.
- Solo la pueden hacer los administradores (ver [roles-y-permisos.md](roles-y-permisos.md)). (`src/app/api/pagos/[id]/anular/route.ts`)

## Vencimientos

Estado de la cuota de cada alumno activo según su último pago vigente (`src/lib/vencimiento.ts`):

| Estado | Condición |
| --- | --- |
| Vencida | El período ya terminó. |
| Por vencer | Vence en los próximos **7 días**. |
| Al día | Vence en más de 7 días. |
| Sin pagos | No tiene pagos vigentes. |

La pantalla ordena primero lo que hay que cobrar: vencidas, por vencer, sin pagos y al día. Los **ingresos del mes** suman los pagos no anulados con fecha dentro del mes en curso (hora de Argentina).

## Ejercicios

- El catálogo se precarga desde `prisma/data/ejercicios.json` solo si la tabla está vacía, para no recrear en cada deploy los ejercicios que se borraron.
- Un ejercicio usado en alguna rutina no se puede eliminar: se desactiva.

## Rutinas

- Estructura: **Rutina → Semanas → Días (lunes a sábado) → Bloques → Ejercicios**. Los bloques son fijos: Activación, Tracción y Empuje (`BLOQUES_RUTINA` en `src/types/Rutina.ts`).
- Máximo de **12 semanas** por rutina. La duración es la cantidad de semanas, aunque alguna esté vacía.
- **Superseries**: un ejercicio puede unirse al anterior del mismo bloque para hacerse seguido, sin descanso. Dos unidos forman una superserie, tres una triserie y más un circuito. La numeración (A1, A2, B1...) no se guarda: se calcula.
- Repeticiones y carga son texto libre ("15 x pierna", "3 lds"). El video es un enlace http(s).
- Al guardar se reemplaza el contenido entero de la rutina. Solo se guardan los días con ejercicios o notas; la API devuelve siempre los 6 días y los 3 bloques. (`src/lib/rutina.ts`)
- **Exportar** genera un PDF para el alumno con lo que hay en pantalla, sin guardar. En el formulario, primero valida.
