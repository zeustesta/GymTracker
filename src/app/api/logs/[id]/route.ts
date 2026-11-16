import { ApiError, leerId, requireAdminGlobal, withHandler } from "@/lib/authz";
import { ERROR_LOG_NO_EXISTE, errorLogToDto } from "@/lib/errorLogDto";
import { prisma } from "@/lib/prismaClient";
import { NextRequest, NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  return withHandler(async (session) => {
    requireAdminGlobal(session);
    const id = await leerId(params, ERROR_LOG_NO_EXISTE);
    const row = await prisma.errorLog.findUnique({ where: { id } });
    if (!row) throw new ApiError(404, [ERROR_LOG_NO_EXISTE]);
    return NextResponse.json(errorLogToDto(row));
  });
}

/** Marca el error como resuelto o lo vuelve a pendiente. Body: `{ resuelto: boolean }`. */
export async function PUT(req: NextRequest, { params }: Params) {
  return withHandler(
    async (session) => {
      requireAdminGlobal(session);
      const id = await leerId(params, ERROR_LOG_NO_EXISTE);
      const body = (await req.json().catch(() => null)) as { resuelto?: unknown } | null;
      if (typeof body?.resuelto !== "boolean") {
        return NextResponse.json({ Errors: ["Resuelto: debe ser verdadero o falso."] }, { status: 400 });
      }

      const row = await prisma.errorLog.update({
        where: { id },
        data: { resuelto: body.resuelto, resueltoEn: body.resuelto ? new Date() : null },
      });
      return NextResponse.json(errorLogToDto(row));
    },
    { notFound: ERROR_LOG_NO_EXISTE },
  );
}
