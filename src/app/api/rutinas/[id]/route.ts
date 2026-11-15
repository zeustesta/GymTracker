import { ApiError, leerId, withHandler } from "@/lib/authz";
import { parseFechaIso } from "@/lib/formato";
import { prisma } from "@/lib/prismaClient";
import { RUTINA_NO_EXISTE, RUTINA_REFERENCIA_INVALIDA, parseRutinaBody, rutinaInclude, rutinaToDto, semanasCreate } from "@/lib/rutina";
import { NextRequest, NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  return withHandler(async () => {
    const id = await leerId(params, RUTINA_NO_EXISTE);

    const rutina = await prisma.rutina.findUnique({ where: { id }, include: rutinaInclude });

    if (!rutina) throw new ApiError(404, [RUTINA_NO_EXISTE]);

    return NextResponse.json(rutinaToDto(rutina));
  });
}

export async function PUT(req: NextRequest, { params }: Params) {
  return withHandler(
    async () => {
      const id = await leerId(params, RUTINA_NO_EXISTE);
      const body = await req.json().catch(() => null);
      const result = parseRutinaBody(body);

      if ('errors' in result) {
        return NextResponse.json({ Errors: result.errors }, { status: 400 });
      }

      // Se chequea aparte porque el P2025 del update tambien puede venir de un
      // alumno o ejercicio inexistente, y el mensaje tiene que ser otro.
      const existe = await prisma.rutina.findUnique({ where: { id }, select: { id: true } });
      if (!existe) throw new ApiError(404, [RUTINA_NO_EXISTE]);

      const { nombre, alumnoId, objetivo, fechaInicio, semanas } = result.data;

      // El contenido se reemplaza entero: se borran las semanas (y en cascada dias y
      // ejercicios) y se vuelven a crear. Nada externo apunta a ellas, asi que no se
      // pierden referencias. Es un solo update anidado: Prisma lo hace en una transaccion.
      const rutina = await prisma.rutina.update({
        where: { id },
        data: {
          nombre,
          objetivo,
          fechaInicio: parseFechaIso(fechaInicio)!,
          alumno: { connect: { id: alumnoId } },
          semanas: { deleteMany: {}, create: semanasCreate(semanas) },
        },
        include: rutinaInclude,
      });

      return NextResponse.json(rutinaToDto(rutina));
    },
    { notFound: RUTINA_REFERENCIA_INVALIDA, fk: RUTINA_REFERENCIA_INVALIDA }
  );
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  return withHandler(
    async () => {
      const id = await leerId(params, RUTINA_NO_EXISTE);
      // Semanas, dias y ejercicios se borran en cascada.
      await prisma.rutina.delete({ where: { id } });

      return new NextResponse(null, { status: 204 });
    },
    { notFound: RUTINA_NO_EXISTE }
  );
}
