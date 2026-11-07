import { alumnoToDto, parseAlumnoBody } from "@/lib/alumno";
import { ApiError, leerId, withHandler } from "@/lib/authz";
import { prisma } from "@/lib/prismaClient";
import { DATO_EXISTENTE, NO_EXISTE } from "@/lib/validationMessages";
import { NextRequest, NextResponse } from "next/server";

type Params = { params: Promise<{id: string}> }

export async function GET(_req: NextRequest, { params }: Params) {
  return withHandler(async () => {
    const id = await leerId(params, NO_EXISTE);

    const alumno = await prisma.alumno.findUnique({
      where: { id }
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

    const alumno = await prisma.alumno.update({
      where: { id },
      data: resultado.data,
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