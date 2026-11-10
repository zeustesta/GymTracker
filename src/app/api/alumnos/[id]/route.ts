import { alumnoRowInclude, alumnoToDto, parseAlumnoBody } from "@/lib/alumno";
import { ApiError, leerId, withHandler } from "@/lib/authz";
import { hoy } from "@/lib/formato";
import { prisma } from "@/lib/prismaClient";
import { DATO_EXISTENTE, NO_EXISTE } from "@/lib/validationMessages";
import { NextRequest, NextResponse } from "next/server";

type Params = { params: Promise<{id: string}> }

export async function GET(_req: NextRequest, { params }: Params) {
  return withHandler(async () => {
    const id = await leerId(params, NO_EXISTE);

    const alumno = await prisma.alumno.findUnique({
      where: { id },
      include: alumnoRowInclude
    });

    if (!alumno) throw new ApiError(404, [NO_EXISTE]);

    return NextResponse.json(alumnoToDto(alumno));
  });
}

export async function PUT(req: NextRequest, { params }: Params) {
  return withHandler(async () => {
    const id = await leerId(params, NO_EXISTE);
    const body = await req.json().catch(() => null);

    const resultado = parseAlumnoBody(body);

    if ("errors" in resultado) {
      return NextResponse.json(
        { Errors: resultado.errors },
        { status: 400 }
      );
    }

    const { planId, ...datos } = resultado.data;

    const alumno = await prisma.$transaction(async (tx) => {
      // Primero el alumno: si no existe da 404 y no se toca nada mas.
      await tx.alumno.update({ where: { id }, data: datos });

      const actual = await tx.alumnoPlan.findFirst({
        where: { alumnoId: id, fechaHasta: null },
        select: { planId: true }
      });

      // Cambiar de plan cierra la asignacion abierta, asi queda el historial.
      if ((actual?.planId ?? null) !== planId) {
        if (planId !== null) {
          const plan = await tx.plan.findUnique({ where: { id: planId }, select: { activo: true } });
          if (!plan?.activo) throw new ApiError(400, ["El plan elegido no existe o está inactivo."]);
        }

        const fecha = hoy();
        await tx.alumnoPlan.updateMany({
          where: { alumnoId: id, fechaHasta: null },
          data: { fechaHasta: fecha }
        });

        if (planId !== null) {
          await tx.alumnoPlan.create({ data: { alumnoId: id, planId, fechaDesde: fecha } });
        }
      }

      return tx.alumno.findUniqueOrThrow({ where: { id }, include: alumnoRowInclude });
    });

    return NextResponse.json(alumnoToDto(alumno));
  }, {
    notFound: NO_EXISTE,
    unique: DATO_EXISTENTE,
  });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  return withHandler(
    async () => {
      const id = await leerId(params, NO_EXISTE);
      await prisma.alumno.delete({
        where: { id }
      });

      return new NextResponse(null, { status: 204 });
    },
    { 
      notFound: NO_EXISTE, 
      fk: { message: "No se puede eliminar: el alumno tiene pagos registrados. Podés desactivarlo.", status: 409 } 
    }
  )
}