import type { Prisma } from "@/generated/prisma/client";
import { requireAdmin, withHandler } from "@/lib/authz";
import { pagedResponse, parsePageParams } from "@/lib/pagination";
import { prisma } from "@/lib/prismaClient";
import {
  parseUsuarioBody,
  sinAdminGlobal,
  USUARIO_DUPLICADO,
  usuarioSelect,
  usuarioToDto,
  validarEmailDisponible,
} from "@/lib/usuario";
import { NextRequest, NextResponse } from "next/server";

/** Filtros: `q` (cada palabra en el email o el nombre), `rol` y `activo` ("true" / "false"). */
function filtros(sp: URLSearchParams): Prisma.UserWhereInput {
  const and: Prisma.UserWhereInput[] = (sp.get("q") ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .map((palabra) => ({
      OR: [
        { email: { contains: palabra, mode: "insensitive" } },
        { name: { contains: palabra, mode: "insensitive" } },
      ],
    }));
  const rol = sp.get("rol");
  if (rol === "ADMINISTRADOR" || rol === "PROFESOR") and.push({ rol });
  const activo = sp.get("activo");
  if (activo === "true" || activo === "false") and.push({ activo: activo === "true" });
  return { AND: [...and, sinAdminGlobal()] };
}

export async function GET(req: NextRequest) {
  return withHandler(async (session) => {
    requireAdmin(session);
    const sp = req.nextUrl.searchParams;
    const where = filtros(sp);
    const orderBy: Prisma.UserOrderByWithRelationInput[] = [{ activo: "desc" }, { email: "asc" }];

    const paging = parsePageParams(sp);
    if (paging) {
      const [rows, total] = await Promise.all([
        prisma.user.findMany({ where, orderBy, select: usuarioSelect, skip: paging.skip, take: paging.take }),
        prisma.user.count({ where }),
      ]);
      return NextResponse.json(pagedResponse(rows.map(usuarioToDto), total, paging));
    }

    const rows = await prisma.user.findMany({ where, orderBy, select: usuarioSelect });
    return NextResponse.json(rows.map(usuarioToDto));
  });
}

/** Alta de un usuario habilitado para entrar con Google (por defecto, Profesor). */
export async function POST(req: NextRequest) {
  return withHandler(
    async (session) => {
      requireAdmin(session);
      const parsed = parseUsuarioBody(await req.json().catch(() => null), true);
      if ("errors" in parsed) {
        return NextResponse.json({ Errors: parsed.errors }, { status: 400 });
      }
      await validarEmailDisponible(parsed.data.email);

      const row = await prisma.user.create({ data: parsed.data, select: usuarioSelect });
      return NextResponse.json(usuarioToDto(row), { status: 201 });
    },
    { unique: USUARIO_DUPLICADO },
  );
}
