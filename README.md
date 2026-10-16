# GymTracker

Aplicación web para gestionar los socios de un gimnasio y controlar los vencimientos mensuales de sus cuotas. Permite ver de un vistazo quién está al día, quién vence pronto y quién tiene la cuota vencida, y registrar los pagos a medida que llegan.

## Funcionalidades

### Actuales

- Proyecto base en Next.js (App Router) con TypeScript y React Compiler.
- Mantine configurado como librería de UI (estilos, `ColorSchemeScript`, PostCSS preset).
- TanStack Query configurado con su `QueryClientProvider` y devtools (`src/app/providers.tsx`).

### Planeadas

- **Socios**: alta, baja y modificación (nombre, DNI, contacto, plan asignado, estado).
- **Planes**: ABM de planes de cuota (nombre, precio, duración).
- **Pagos**: registro de pagos por socio, que extiende la fecha de vencimiento.
- **Vencimientos**: pantalla con los socios vencidos y por vencer, con filtros y tablas (`mantine-datatable`).
- **Login con Google**: acceso restringido a una lista de emails permitidos.

## Stack

| Área | Tecnología |
| --- | --- |
| Framework | Next.js 16 (App Router, `src/`, React Compiler) |
| UI | React 19, Mantine 9, mantine-datatable |
| Datos en el cliente | TanStack Query 5 |
| Fechas | dayjs, `@mantine/dates` |
| Autenticación | Auth.js v5 (proveedor Google) |
| Base de datos | Prisma 7 + Neon (PostgreSQL) |
| Deploy | Vercel |

> mantine-datatable, Auth.js y Prisma todavía no están instalados; se suman en las próximas etapas del roadmap.

## Requisitos

- Node.js **20.9 o superior**
- npm
- Una base de datos PostgreSQL (recomendado: [Neon](https://neon.tech))
- Credenciales OAuth de Google (para el login)

## Instalación y ejecución local

```bash
git clone https://github.com/zeustesta/GymTracker.git
cd GymTracker
npm install
cp .env.example .env.local   # completar con valores reales
npm run dev
```

La app queda disponible en [http://localhost:3000](http://localhost:3000).

## Variables de entorno

Copiá `.env.example` a `.env.local` y completá los valores. **Nunca commitees archivos `.env` con secretos** (ya están ignorados en `.gitignore`).

| Variable | Descripción |
| --- | --- |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL (Neon). |
| `AUTH_SECRET` | Secreto de Auth.js. Se genera con `npx auth secret`. |
| `AUTH_GOOGLE_ID` | Client ID de OAuth de Google. |
| `AUTH_GOOGLE_SECRET` | Client secret de OAuth de Google. |
| `AUTH_ALLOWED_EMAILS` | Emails autorizados a ingresar, separados por coma. |

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Build de producción. |
| `npm run start` | Sirve el build de producción. |
| `npm run lint` | Corre ESLint. |

## Estructura de carpetas

```
.
├── public/               # Archivos estáticos
├── src/
│   └── app/              # Rutas (App Router)
│       ├── layout.tsx    # Layout raíz con Mantine
│       ├── providers.tsx # Providers de Mantine y TanStack Query
│       └── page.tsx      # Página de inicio
├── .env.example          # Plantilla de variables de entorno
├── next.config.ts
└── postcss.config.mjs    # PostCSS para Mantine
```

A medida que avance el proyecto se suman `prisma/` (schema y migraciones) y `src/app/api/auth/` (Auth.js).

## Roadmap

1. Modelo de datos `Socio` / `Plan` / `Pago` con Prisma y conexión a Neon.
2. ABM de socios y de planes.
3. Registro de pagos.
4. Pantalla de vencimientos.
5. Login con Google restringido a emails permitidos.
6. Deploy en Vercel.

## Deploy

El deploy se hace en [Vercel](https://vercel.com):

1. Importar el repositorio de GitHub en Vercel.
2. Cargar las variables de entorno de la tabla anterior en el proyecto de Vercel.
3. En Google Cloud Console, agregar `https://<tu-dominio>/api/auth/callback/google` como URI de redirección autorizada.
4. Cada push a `main` dispara un deploy de producción.
