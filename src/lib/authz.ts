import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";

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
 * Envuelve un route handler: ejecuta `fn` y convierte los errores conocidos
 * (ApiError y los de Prisma indicados en `errors`) en `{ Errors: [...] }` con
 * el status correcto. Cualquier otro error se relanza y Next responde 500.
 *
 * TODO(auth): cuando llegue Auth.js, exigir sesion aca antes de llamar a `fn`.
 */
export async function withHandler(
  fn: () => Promise<NextResponse>,
  errors: HandlerErrors = {},
): Promise<NextResponse> {
  try {
    return await fn();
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
    throw error;
  }
}
