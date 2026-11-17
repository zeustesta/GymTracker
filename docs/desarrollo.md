# Desarrollo

## Flujo de trabajo

1. Partir de `main` actualizado y crear una rama por tema:
   - `feature/...` para funcionalidades nuevas.
   - `fix/...` para correcciones.
   - `chore/...` para mantenimiento (dependencias, configuración).
   - `docs/...` para documentación.
2. Hacer los cambios y verificarlos (ver abajo).
3. Abrir un PR contra `main`. La plantilla del PR tiene una lista de control que incluye la documentación.
4. Al mergear a `main`, Vercel despliega a producción.

## Verificación antes del PR

```bash
npx tsc --noEmit   # tipos
npm run lint       # ESLint
```

Y probar el cambio en la app con `npm run dev`, en escritorio y, si toca pantallas, en el teléfono (o con la vista de dispositivo del navegador).

> **No correr `next build` con `npm run dev` andando**: pisa el caché de Turbopack del servidor de desarrollo. Para verificar alcanza con `tsc` y ESLint; el build completo lo corre Vercel.

## Base de datos

- El modelo está en `prisma/schema.prisma`. Las reglas de cada tabla se documentan con comentarios `///` ahí mismo.
- Para cambiar el modelo: editar el schema y correr `npm run db:migrate:dev`, que crea la migración en `prisma/migrations/` y regenera el cliente. La migración se commitea junto con el cambio.
- En producción las migraciones se aplican solas en el build (`prisma migrate deploy`).
- El seed es idempotente y corre en cada deploy: no debe pisar datos cargados por los usuarios.

## Dependencias

- `next` y `eslint-config-next` van siempre en la misma versión exacta.
- Las actualizaciones de seguridad que avisa `next dev` conviene aplicarlas en una rama `chore/...` propia.

## Cómo mantener la documentación

La documentación vive en el repositorio, en Markdown, y se actualiza **en el mismo PR** que el cambio que la vuelve vieja. Así nunca queda desfasada respecto del código que está en `main`.

| Si el cambio... | Actualizar |
| --- | --- |
| Agrega o quita una funcionalidad o pantalla | Tabla de funcionalidades del `README.md` |
| Agrega una variable de entorno o un script | `README.md` y `.env.example` |
| Cambia qué puede hacer un rol | [roles-y-permisos.md](roles-y-permisos.md) |
| Cambia una regla (períodos, vencimientos, precios, rutinas...) | [reglas-de-negocio.md](reglas-de-negocio.md) y el comentario en el código |
| Cambia la estructura o una convención | [arquitectura.md](arquitectura.md) |
| Cambia el flujo de trabajo | Este documento |

Criterios:

- **El detalle va junto al código**, en comentarios; `docs/` resume y dice dónde mirar. No copiar código ni listas que cambian seguido (endpoints, componentes): se desactualizan rápido.
- **Explicar el porqué**, no lo que el código ya dice.
- Si una regla está en el código y en `docs/` y no coinciden, manda el código: corregir el documento.
