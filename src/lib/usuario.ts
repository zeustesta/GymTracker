import type { Prisma } from "@/generated/prisma/client";
import { emailAdminGlobal } from "@/lib/adminGlobal";
import { ApiError } from "@/lib/authz";
import { prisma } from "@/lib/prismaClient";
import { FORMATO_INVALIDO, REQUERIDO } from "@/lib/validationMessages";
import type { RolUsuario, UsuarioRowDTO } from "@/types/Usuario";

export const USUARIO_DUPLICADO = "Ya existe un usuario con ese email.";
export const USUARIO_NO_EXISTE = "El usuario no existe.";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ROLES: readonly RolUsuario[] = ["ADMINISTRADOR", "PROFESOR"];

export const usuarioSelect = {
  id: true,
  email: true,
  name: true,
  rol: true,
  activo: true,
  _count: { select: { accounts: true } },
} satisfies Prisma.UserSelect;

type UsuarioRow = Prisma.UserGetPayload<{ select: typeof usuarioSelect }>;

export function usuarioToDto(row: UsuarioRow): UsuarioRowDTO {
  return {
    id: row.id,
    email: row.email,
    nombre: row.name,
    rol: row.rol,
    activo: row.activo,
    googleVinculado: row._count.accounts > 0,
  };
}

/** Lee el `[id]` (UUID) de la ruta: si no tiene formato de UUID responde 404 en vez de un 500 de Postgres. */
export async function leerUsuarioId(params: Promise<{ id: string }>): Promise<string> {
  const { id } = await params;
  if (!UUID.test(id)) throw new ApiError(404, [USUARIO_NO_EXISTE]);
  return id;
}

/**
 * Excluye al administrador global (ADMIN_EMAIL): no aparece en Usuarios ni se puede
 * consultar o modificar desde ahi, asi nadie le quita permisos desde la app.
 */
export function sinAdminGlobal(): Prisma.UserWhereInput {
  const email = emailAdminGlobal();
  return email ? { NOT: { email: { equals: email, mode: "insensitive" } } } : {};
}

export interface UsuarioInput {
  email: string;
  name: string | null;
  rol: RolUsuario;
  activo: boolean;
}

/**
 * Valida el body de alta (`conEmail`) o modificacion. En la modificacion el email
 * no se valida ni se usa: no cambia, porque es el que vincula la cuenta de Google.
 */
export function parseUsuarioBody(body: unknown, conEmail: boolean): { data: UsuarioInput } | { errors: string[] } {
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const email = String(b.email ?? "").trim().toLowerCase();
  const name = String(b.nombre ?? "").trim().replace(/\s+/g, " ") || null;
  const rol = b.rol as RolUsuario;

  const errors: string[] = [];
  if (conEmail) {
    if (!email) errors.push(`Email: ${REQUERIDO}`);
    else if (!EMAIL.test(email)) errors.push(`Email: ${FORMATO_INVALIDO}`);
  }
  if (!ROLES.includes(rol)) errors.push("El rol no es válido.");
  if (typeof b.activo !== "boolean") errors.push("Activo: debe ser verdadero o falso.");
  if (errors.length > 0) return { errors };

  return { data: { email, name, rol, activo: b.activo as boolean } };
}

/** Email repetido sin distinguir mayusculas (el indice unico de la base si las distingue). */
export async function validarEmailDisponible(email: string): Promise<void> {
  const existente = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
    select: { id: true },
  });
  if (existente) throw new ApiError(409, [USUARIO_DUPLICADO]);
}

/**
 * Un administrador no puede desactivarse ni quitarse el rol a si mismo: se
 * quedaria afuera de la gestion de usuarios (y podria no quedar ninguno).
 */
export function validarCambioPropio(id: string, sesionUserId: string, data: UsuarioInput): void {
  if (id !== sesionUserId) return;
  if (!data.activo) throw new ApiError(409, ["No podés desactivar tu propio usuario."]);
  if (data.rol !== "ADMINISTRADOR") throw new ApiError(409, ["No podés quitarte el rol de Administrador."]);
}
