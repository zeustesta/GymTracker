# GymTracker

Aplicación web para gestionar un gimnasio: alumnos, planes, cobro de cuotas y vencimientos, catálogo de ejercicios y rutinas de entrenamiento. Muestra de un vistazo quién está al día, quién vence pronto y quién tiene la cuota vencida.

## Funcionalidades

| Módulo | Qué permite |
| --- | --- |
| **Inicio** | Resumen: alumnos activos, cuotas pendientes, vencimientos de la semana e ingresos del mes. |
| **Vencimientos** | Estado de la cuota de cada alumno activo (vencida, por vencer, al día, sin pagos) y registro rápido del pago. |
| **Pagos** | Alta y modificación de pagos con el período que cubren. Anulación (solo administradores). |
| **Alumnos** | Altas, bajas y fichas, con el plan asignado y su historial. |
| **Planes** | Planes del gimnasio con historial de precios por fecha de vigencia. |
| **Ejercicios** | Catálogo de ejercicios (precargado en español), por grupo muscular y equipamiento. |
| **Rutinas** | Rutinas por alumno: semanas, días, bloques (Activación, Tracción, Empuje) y superseries. Exportación a PDF. |
| **Usuarios** | Quién puede ingresar y con qué rol (solo administradores). |
| **Logs de errores** | Errores inesperados de la API y del navegador (solo el administrador global). |

El acceso es con Google y solo para usuarios dados de alta. Los permisos de cada rol están en [docs/roles-y-permisos.md](docs/roles-y-permisos.md).

## Documentación

| Documento | Contenido |
| --- | --- |
| [docs/arquitectura.md](docs/arquitectura.md) | Estructura del proyecto, cómo viaja una petición y convenciones del código. |
| [docs/roles-y-permisos.md](docs/roles-y-permisos.md) | Roles, qué puede hacer cada uno y dónde se valida. |
| [docs/reglas-de-negocio.md](docs/reglas-de-negocio.md) | Pagos, períodos, vencimientos, precios, anulaciones y rutinas. |
| [docs/desarrollo.md](docs/desarrollo.md) | Flujo de trabajo: ramas, migraciones, verificación y cómo mantener la documentación. |

## Stack

| Área | Tecnología |
| --- | --- |
| Framework | Next.js 16 (App Router, `src/`, React Compiler) |
| UI | React 19, Mantine 9, mantine-datatable, Tabler Icons |
| Datos en el cliente | TanStack Query 5 |
| Fechas | dayjs, `@mantine/dates` |
| PDF | `@react-pdf/renderer` |
| Autenticación | Auth.js v5 (Google, sesión JWT) |
| Base de datos | Prisma 7 + Neon (PostgreSQL) |
| Deploy | Vercel |

## Requisitos

- Node.js **20.9 o superior** y npm
- Una base de datos PostgreSQL (recomendado: [Neon](https://neon.tech))
- Credenciales OAuth de Google

## Instalación y ejecución local

```bash
git clone https://github.com/zeustesta/GymTracker.git
cd GymTracker
npm install                  # también genera el cliente de Prisma
cp .env.example .env.local   # completar con valores reales
npm run db:migrate           # aplica las migraciones
npm run db:seed              # crea el administrador inicial y carga los ejercicios
npm run dev
```

La app queda disponible en [http://localhost:3000](http://localhost:3000). Entrá con la cuenta de Google de `ADMIN_EMAIL` y, desde **Usuarios**, da de alta a los demás.

## Variables de entorno

Copiá `.env.example` a `.env.local` y completá los valores. **Nunca commitees archivos `.env` con secretos** (están ignorados en `.gitignore`).

| Variable | Descripción |
| --- | --- |
| `DATABASE_URL` | Conexión a PostgreSQL **con** pooler (`-pooler` en el host). La usa la app. |
| `DIRECT_URL` | La misma conexión **sin** pooler. La usa Prisma para migraciones, seed y Studio. |
| `AUTH_SECRET` | Secreto de Auth.js. Se genera con `npx auth secret`. |
| `AUTH_GOOGLE_ID` | Client ID de OAuth de Google. |
| `AUTH_GOOGLE_SECRET` | Client secret de OAuth de Google. |
| `ADMIN_EMAIL` | Administrador global: el seed lo da de alta, tiene todos los permisos y es el único que ve los logs. Se lee también en ejecución. |

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Aplica migraciones, corre el seed y hace el build de producción (es lo que corre Vercel). |
| `npm run start` | Sirve el build de producción. |
| `npm run lint` | Corre ESLint. |
| `npm run db:migrate` | Aplica las migraciones pendientes. |
| `npm run db:migrate:dev` | Crea una migración nueva a partir de cambios en `prisma/schema.prisma`. |
| `npm run db:seed` | Seed idempotente: administrador inicial y catálogo de ejercicios. |
| `npm run db:studio` | Abre Prisma Studio. |
| `npm run usuarios -- <acción>` | Respaldo de consola para gestionar usuarios: `listar`, `agregar <email> "Nombre" [--admin]`, `desactivar <email>`, `activar <email>`. |

## Deploy

El deploy se hace en [Vercel](https://vercel.com):

1. Importar el repositorio de GitHub en Vercel.
2. Cargar todas las variables de entorno de la tabla anterior. `ADMIN_EMAIL` tiene que estar disponible en ejecución, no solo en el build.
3. En Google Cloud Console, agregar `https://<tu-dominio>/api/auth/callback/google` como URI de redirección autorizada.
4. Cada push a `main` dispara un deploy de producción. El build aplica las migraciones y corre el seed antes de compilar.
