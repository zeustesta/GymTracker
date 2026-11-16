import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { auth } from "@/lib/auth";
import { describirError, HEADER_METODO, HEADER_RUTA, registrarError } from "@/lib/errorLog";
import type { RolUsuario } from "@/types/Usuario";

/**
 * Autorizacion de los route handlers. Una sola empresa: cualquier usuario
 * habilitado (logueado) ve y edita todos los datos, asi que alcanza con exigir
 * sesion. Lo exclusivo del rol Administrador llama a `requireAdmin`.
 * `src/proxy.ts` ya corta antes las requests sin sesion; esto es la segunda
 * barrera, por si una ruta queda afuera del matcher del proxy.
 */

/**
 * Error de negocio con status HTTP. Se tira desde cualquier punto de un handler
 * (incluso dentro de una `$transaction`, que asi hace rollback) y `withHandler`
 * lo convierte en la respuesta `{ Errors: [...] }`.
 */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly messages: string[],
  ) {
    super(messages[0] ?? "Error.");
    this.name = "ApiError";
  }
}

export async function leerId(params: Promise<{ id: string }>, noExiste: string): Promise<number> {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) throw new ApiError(404, [noExiste]);
  return n;
}

export class AuthzError extends ApiError {
  constructor(status: 401 | 403, messages: string[]) {
    super(status, messages);
    this.name = "AuthzError";
  }
}

export interface RequestSession {
  /** Id (UUID) del usuario logueado. */
  userId: string;
  email: string;
  rol: RolUsuario;
  isAdmin: boolean;
  /** Administrador global (ADMIN_EMAIL, ver src/lib/adminGlobal.ts). */
  adminGlobal: boolean;
}

/** Sesion de la request, o 401 si no hay usuario logueado. */
export async function requireSession(): Promise<RequestSession> {
  const session = await auth();
  if (!session?.user?.id) throw new AuthzError(401, ["No autorizado."]);
  return {
    userId: session.user.id,
    email: session.user.email ?? "",
    rol: session.user.rol,
    isAdmin: session.user.isAdmin,
    adminGlobal: session.user.adminGlobal,
  };
}

/**
 * Exige que el rol de la sesion este en `roles` (403 si no). Para acciones que no
 * alcanza con estar logueado: si en el futuro entran otros perfiles (ej. alumnos),
 * no las heredan solo por tener sesion.
 */
export function requireRol(session: RequestSession, roles: readonly RolUsuario[]): void {
  if (!roles.includes(session.rol)) throw new AuthzError(403, ["No tenés permisos para realizar esta acción."]);
}

/** Para rutas exclusivas del rol Administrador: 403 si la sesion no lo tiene. */
export function requireAdmin(session: RequestSession): void {
  if (!session.isAdmin) throw new AuthzError(403, ["Acceso restringido a los administradores."]);
}

/** Para lo exclusivo del administrador global (logs de errores): 403 si la sesion no lo es. */
export function requireAdminGlobal(session: RequestSession): void {
  if (!session.adminGlobal) throw new AuthzError(403, ["Acceso restringido."]);
}

interface HandlerErrors {
  /** Mensaje 404 para P2025 (el registro no existe). */
  notFound?: string;
  /** Mensaje (y status, 400 por defecto) para una FK invalida o un borrado bloqueado. */
  fk?: string | { message: string; status?: number };
  /** Mensaje 409 para P2002 (viola un indice unico, ej. DNI repetido). */
  unique?: string;
}

/**
 * P2003 cubre las FK que el adapter reconoce. Un borrado bloqueado por
 * `ON DELETE RESTRICT` (el default de Prisma) llega con el adapter de Neon como
 * el generico P2039, con el codigo de Postgres en `driverAdapterError.cause`.
 */
function isForeignKeyViolation(error: Prisma.PrismaClientKnownRequestError): boolean {
  if (error.code === "P2003") return true;
  const cause = (error.meta?.driverAdapterError as { cause?: { originalCode?: string } } | undefined)?.cause;
  return error.code === "P2039" && (cause?.originalCode === "23001" || cause?.originalCode === "23503");
}

/**
 * Envuelve un route handler: exige sesion (401 si no hay), ejecuta `fn` con la
 * sesion resuelta y convierte los errores conocidos (ApiError y los de Prisma
 * indicados en `errors`) en `{ Errors: [...] }` con el status correcto.
 * Cualquier otro error se registra en los logs de errores y se relanza: Next responde 500.
 */
export async function withHandler(
  fn: (session: RequestSession) => Promise<NextResponse>,
  errors: HandlerErrors = {},
): Promise<NextResponse> {
  let session: RequestSession | null = null;
  try {
    session = await requireSession();
    return await fn(session);
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json({ Errors: error.messages }, { status: error.status });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025" && errors.notFound) {
        return NextResponse.json({ Errors: [errors.notFound] }, { status: 404 });
      }
      if (isForeignKeyViolation(error) && errors.fk) {
        const fk = typeof errors.fk === "string" ? { message: errors.fk } : errors.fk;
        return NextResponse.json({ Errors: [fk.message] }, { status: fk.status ?? 400 });
      }
      if (error.code === "P2002" && errors.unique) {
        return NextResponse.json({ Errors: [errors.unique] }, { status: 409 });
      }
    }
    await registrarErrorApi(error, session);
    throw error;
  }
}

/** Registra un 500 con la peticion que lo causo (metodo y ruta los agrega src/proxy.ts). */
async function registrarErrorApi(error: unknown, session: RequestSession | null): Promise<void> {
  const h = await headers().catch(() => null);
  const { mensaje, stack } = describirError(error);
  await registrarError({
    origen: "API",
    mensaje,
    stack,
    metodo: h?.get(HEADER_METODO),
    ruta: h?.get(HEADER_RUTA),
    status: 500,
    usuarioEmail: session?.email,
    navegador: h?.get("user-agent"),
  });
}
