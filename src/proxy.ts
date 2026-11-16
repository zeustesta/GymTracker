import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { Routes } from "@/config/routes";
import { HEADER_METODO, HEADER_RUTA } from "@/lib/errorLog";

/**
 * Primera barrera de seguridad: corre antes de cada pagina y cada /api/*.
 * - Sin sesion: las paginas redirigen a /login (con `next` para volver) y la API responde 401.
 * - Con sesion: /login redirige al inicio, las rutas de ADMIN_PATHS exigen rol Administrador
 *   y las de ADMIN_GLOBAL_PATHS, ser el administrador global (ADMIN_EMAIL).
 * Los route handlers vuelven a exigir sesion con `withHandler` (src/lib/authz.ts).
 */

const PUBLIC_PATHS: string[] = [Routes.Login];

// Exclusivo del rol Administrador (la API igual lo valida con `requireAdmin`).
const ADMIN_PATHS: string[] = [Routes.Usuarios, "/api/usuarios"];

// Exclusivo del administrador global. La API de logs no va aca: cualquier usuario
// reporta los errores de su navegador con POST /api/logs; las consultas las valida
// el handler con `requireAdminGlobal`.
const ADMIN_GLOBAL_PATHS: string[] = [Routes.Logs];

function matches(pathname: string, path: string): boolean {
  return pathname === path || pathname.startsWith(`${path}/`);
}

function isPublic(pathname: string): boolean {
  return PUBLIC_PATHS.includes(pathname) || pathname.startsWith("/api/auth/");
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith("/api/");
  const session = await auth();

  if (!session) {
    if (isPublic(pathname)) return NextResponse.next();
    if (isApi) return NextResponse.json({ Errors: ["No autorizado."] }, { status: 401 });

    const loginUrl = new URL(Routes.Login, req.url);
    loginUrl.searchParams.set("next", pathname);
    const res = NextResponse.redirect(loginUrl);
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  if (pathname === Routes.Login) {
    return NextResponse.redirect(new URL(Routes.Home, req.url));
  }
  if (ADMIN_PATHS.some((p) => matches(pathname, p)) && !session.user?.isAdmin) {
    if (isApi) return NextResponse.json({ Errors: ["Acceso restringido a los administradores."] }, { status: 403 });
    return NextResponse.redirect(new URL(Routes.Home, req.url));
  }
  if (ADMIN_GLOBAL_PATHS.some((p) => matches(pathname, p)) && !session.user?.adminGlobal) {
    return NextResponse.redirect(new URL(Routes.Home, req.url));
  }

  if (isApi) {
    // Metodo y ruta para el log de errores (src/lib/authz.ts). Se pisan siempre: el
    // cliente no puede mandarlos. Van en la request, no en la respuesta.
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set(HEADER_METODO, req.method);
    requestHeaders.set(HEADER_RUTA, pathname + req.nextUrl.search);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const res = NextResponse.next();
  // Evita que "atras" muestre una pagina protegida desde el cache del navegador
  // despues de cerrar sesion: `no-store` deshabilita el bfcache.
  res.headers.set("Cache-Control", "no-store, must-revalidate");
  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
