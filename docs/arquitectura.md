# Arquitectura

Una sola aplicación Next.js con las páginas (cliente) y la API (route handlers) en el mismo proyecto. Es para una sola empresa: cualquier usuario habilitado ve todos los datos, y algunas acciones se restringen por rol (ver [roles-y-permisos.md](roles-y-permisos.md)).

## Estructura

```
prisma/
├── schema.prisma          # Modelo de datos (comentarios con las reglas de cada tabla)
├── migrations/            # Migraciones SQL, una carpeta por cambio
├── seed.mjs               # Administrador inicial y catálogo de ejercicios
└── data/ejercicios.json   # Catálogo precargado (free-exercise-db, traducido)
scripts/usuarios.mjs       # Gestión de usuarios por consola (respaldo)
src/
├── proxy.ts               # Corre antes de cada página y /api/*: sesión y rutas restringidas
├── app/
│   ├── (root)/            # Páginas. Cada módulo: page.tsx, nuevo/, [id]/, [id]/editar/ y _components/
│   └── api/               # Route handlers REST, uno por recurso
├── components/            # Componentes compartidos (AppShell, Layouts, Selects, Tables...)
├── config/routes.ts       # Todas las rutas de páginas
├── lib/                   # Lógica compartida: auth, permisos, reglas de negocio, helpers de query
├── services/              # Clientes de la API para el front (uno por recurso)
├── types/                 # DTOs y constantes compartidas entre front y API
├── generated/prisma/      # Cliente de Prisma generado (no se edita a mano)
└── theme.ts               # Tema de Mantine
```

> En Next.js 16 el antiguo `middleware.ts` se llama `proxy.ts`. Ante cualquier duda de API de Next, la referencia es `node_modules/next/dist/docs/`, no la documentación de versiones anteriores.

## Cómo viaja una petición

1. **Página** (`src/app/(root)/...`): componente cliente que usa TanStack Query (`useQuery` / `useMutation`) con las claves de `src/lib/queryKeys.ts`.
2. **Servicio** (`src/services/*Service.ts`): llama a la API con `apiFetch` (`src/lib/apiFetch.ts`). Ante un 401 manda al login y vuelve a la misma pantalla.
3. **Proxy** (`src/proxy.ts`): sin sesión, la página redirige a `/login` y la API responde 401. También corta las rutas exclusivas de administradores.
4. **Route handler** (`src/app/api/...`): envuelto en `withHandler` (`src/lib/authz.ts`), que vuelve a exigir sesión, valida el rol si hace falta (`requireRol`, `requireAdmin`, `requireAdminGlobal`) y traduce los errores.
5. **Base**: Prisma con el adapter de Neon (`src/lib/prismaClient.ts`). Las validaciones y reglas de cada recurso están en `src/lib/<recurso>.ts`.

## Convenciones

- **Errores de la API**: siempre `{ Errors: string[] }` con el status que corresponda. Desde el handler se tira `ApiError(status, mensajes)`, también dentro de una transacción (hace rollback). Los errores de Prisma conocidos (no existe, FK, único) se traducen con las opciones de `withHandler`.
- **Errores 500**: se guardan en la tabla `error_logs` junto con los del navegador (pantalla **Logs**, solo administrador global). Los resueltos se borran después de un plazo.
- **Permisos**: los roles de cada acción están en `src/lib/permisos.ts` y los usa tanto la API (`requireRol`) como el front (mostrar u ocultar botones). Ocultar un botón nunca alcanza: la API siempre valida.
- **Cache del cliente**: después de una mutación se invalida lo que cambió (`src/lib/queryCache.ts`). Las fichas se muestran al instante con lo que ya trajo la grilla (`buscarEnListas`) mientras se pide el dato actualizado.
- **Doble clic**: los formularios usan `useMutacionUnica` y la navegación usa `useNavegacion` y el `Link` de `src/components/Navegacion/Link.tsx`, para no enviar ni navegar dos veces.
- **Fechas**: las fechas sin hora (`@db.Date`) viajan como `YYYY-MM-DD` y se manejan en UTC o como texto, para que el navegador no muestre el día anterior. "Hoy" se calcula en hora de Argentina, porque el servidor puede correr en UTC. Los helpers están en `src/lib/formato.ts`.
- **Idioma**: la interfaz y los mensajes están en español rioplatense. Los nombres del dominio también (`Alumno`, `Pago`, `Rutina`...).
- **Comentarios**: las reglas no obvias se explican en un comentario junto al código que las implementa. Esta carpeta `docs/` resume y enlaza; no reemplaza esos comentarios.
