import { ApiError, leerId, withHandler } from "@/lib/authz";
import { EJERCICIO_EXISTENTE, ejercicioToDto, parseEjercicioBody } from "@/lib/ejercicio";
import { prisma } from "@/lib/prismaClient";
import { NO_EXISTE } from "@/lib/validationMessages";
import { NextRequest, NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  return withHandler(async () => {
    const id = await leerId(params, NO_EXISTE);

    const ejercicio = await prisma.ejercicio.findUnique({ where: { id } });

    if (!ejercicio) throw new ApiError(404, [NO_EXISTE]);

    return NextResponse.json(ejercicioToDto(ejercicio));
  });
}

export async function PUT(req: NextRequest, { params }: Params) {
  return withHandler(
    async () => {
      const id = await leerId(params, NO_EXISTE);
      const body = await req.json().catch(() => null);
      const result = parseEjercicioBody(body);

      if ('errors' in result) {
        return NextResponse.json({ Errors: result.errors }, { status: 400 });
      }

      const ejercicio = await prisma.ejercicio.update({
        where: { id },
        data: result.data
      });

      return NextResponse.json(ejercicioToDto(ejercicio));
    },
    { notFound: NO_EXISTE, unique: EJERCICIO_EXISTENTE }
  );
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  return withHandler(
    async () => {
      const id = await leerId(params, NO_EXISTE);
      await prisma.ejercicio.delete({ where: { id } });

      return new NextResponse(null, { status: 204 });
    },
    {
      notFound: NO_EXISTE,
      // Hoy nada referencia a un ejercicio; queda listo para cuando existan rutinas.
      fk: { message: "No se puede eliminar: el ejercicio está en uso. Podés desactivarlo.", status: 409 }
    }
  );
}
