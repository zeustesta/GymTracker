# Roles y permisos

## Acceso

- El login es con Google y **no hay alta libre**: solo entra un email que ya existe en la tabla `users` y está activo.
- El primer administrador lo crea el seed a partir de `ADMIN_EMAIL`. Los demás usuarios los da de alta un administrador desde **Usuarios** (o por consola con `npm run usuarios`).
- La sesión es un JWT firmado. El rol se revalida contra la base cada pocos minutos: desactivar un usuario o cambiarle el rol corta o actualiza su sesión abierta en ese plazo.

## Roles

| Rol | Quién es |
| --- | --- |
| **Profesor** | Rol por defecto. Trabaja con alumnos, pagos, rutinas y catálogos. |
| **Administrador** | Todo lo del Profesor, más la gestión de usuarios y la anulación de pagos. |
| **Administrador global** | El usuario de `ADMIN_EMAIL`. Es Administrador aunque en la base figure otro rol, es el único que ve los logs de errores y no aparece en **Usuarios** (nadie le puede quitar permisos desde la app). |

## Qué puede hacer cada rol

| Acción | Profesor | Administrador | Admin. global |
| --- | :---: | :---: | :---: |
| Ver inicio, vencimientos, alumnos, planes, ejercicios, rutinas y pagos | ✅ | ✅ | ✅ |
| Alta, modificación y baja de alumnos, planes, ejercicios y rutinas | ✅ | ✅ | ✅ |
| Registrar y modificar pagos | ✅ | ✅ | ✅ |
| **Anular pagos** | ❌ | ✅ | ✅ |
| **Gestionar usuarios** | ❌ | ✅ | ✅ |
| **Ver y resolver logs de errores** | ❌ | ❌ | ✅ |

## Dónde se valida

Cada restricción se valida en el servidor; el front solo oculta lo que el usuario no puede usar.

| Restricción | Servidor | Front |
| --- | --- | --- |
| Sesión | `src/proxy.ts` y `withHandler` en cada route handler | Redirección al login |
| Gestión de pagos | `requireRol(session, ROLES_GESTION_PAGOS)` | `puedeGestionarPagos` |
| Anulación de pagos | `requireRol(session, ROLES_ANULACION_PAGOS)` en `api/pagos/[id]/anular` | `puedeAnularPagos` en la ficha del pago |
| Usuarios | `ADMIN_PATHS` en `src/proxy.ts` y `requireAdmin` | Sección **Administración** del menú |
| Logs | `ADMIN_GLOBAL_PATHS` en `src/proxy.ts` y `requireAdminGlobal` | Ítem **Logs de errores** del menú |

## Sumar o cambiar un permiso

1. Agregar o modificar la lista de roles y su función `puede...` en `src/lib/permisos.ts`. Se listan los roles explícitamente: si en el futuro se suma otro perfil, no hereda acciones solo por tener sesión.
2. Validar en el route handler con `requireRol`.
3. Ocultar en el front lo que el rol no puede usar, con la función `puede...`.
4. Actualizar la tabla de este documento.
