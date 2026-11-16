import { ApiError, requireAdmin, withHandler } from "@/lib/authz";
import { prisma } from "@/lib/prismaClient";
import {
  leerUsuarioId,
  parseUsuarioBody,
  sinAdminGlobal,
  USUARIO_NO_EXISTE,
  usuarioSelect,
  usuarioToDto,
  validarCambioPropio,
} from "@/lib/usuario";
import { NextRequest, NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  return withHandler(async (session) => {
    requireAdmin(session);
    const id = await leerUsuarioId(params);
    const row = await prisma.user.findFirst({ where: { id, ...sinAdminGlobal() }, select: usuarioSelect });
    if (!row) throw new ApiError(404, [USUARIO_NO_EXISTE]);
    return NextResponse.json(usuarioToDto(row));
  });
}

/** Modifica nombre, rol y estado. El email no cambia y no hay borrado: se desactiva. */
export async function PUT(req: NextRequest, { params }: Params) {
  return withHandler(
    async (session) => {
      requireAdmin(session);
      const id = await leerUsuarioId(params);
      const parsed = parseUsuarioBody(await req.json().catch(() => null), false);
      if ("errors" in parsed) {
        return NextResponse.json({ Errors: parsed.errors }, { status: 400 });
      }
      validarCambioPropio(id, session.userId, parsed.data);
      // El administrador global no se puede modificar desde la app: para la API no existe.
      const existe = await prisma.user.findFirst({ where: { id, ...sinAdminGlobal() }, select: { id: true } });
      if (!existe) throw new ApiError(404, [USUARIO_NO_EXISTE]);

      const { name, rol, activo } = parsed.data;
      const row = await prisma.user.update({
        where: { id },
        data: { name, rol, activo },
        select: usuarioSelect,
      });
      return NextResponse.json(usuarioToDto(row));
    },
    { notFound: USUARIO_NO_EXISTE },
  );
}
