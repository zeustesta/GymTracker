import { Prisma } from "@/generated/prisma/client";
import { withHandler } from "@/lib/authz";
import { pagedResponse, parsePageParams } from "@/lib/pagination";
import { prisma } from "@/lib/prismaClient";
import { parseFechaIso } from "@/lib/formato";
import { RUTINA_REFERENCIA_INVALIDA, parseRutinaBody, rutinaInclude, rutinaRowInclude, rutinaToDto, rutinaToRowDto, semanasCreate } from "@/lib/rutina";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  return withHandler(async () => {
    const searchParams = req.nextUrl.searchParams;

    const q = searchParams.get('q')?.trim();
    const alumnoId = Number(searchParams.get('alumnoId'));

    const where: Prisma.RutinaWhereInput = {};
    if (q) where.nombre = { contains: q, mode: 'insensitive' };
    if (Number.isInteger(alumnoId) && alumnoId > 0) where.alumnoId = alumnoId;

    // Las mas nuevas primero.
    const orderBy: Prisma.RutinaOrderByWithRelationInput[] = [{ fechaInicio: 'desc' }, { id: 'desc' }];

    // Siempre paginado: como pagos, no alimenta combos y la tabla solo crece.
    const pagination = parsePageParams(searchParams) ?? parsePageParams(new URLSearchParams({ page: '1' }))!;

    const [rutinas, total] = await Promise.all([
      prisma.rutina.findMany({ where, orderBy, include: rutinaRowInclude, skip: pagination.skip, take: pagination.take }),
      prisma.rutina.count({ where }),
    ]);

    return NextResponse.json(pagedResponse(rutinas.map(rutinaToRowDto), total, pagination));
  });
}

export async function POST(req: NextRequest) {
  return withHandler(
    async () => {
      const body = await req.json().catch(() => null);
      const result = parseRutinaBody(body);

      if ('errors' in result) {
        return NextResponse.json({ Errors: result.errors }, { status: 400 });
      }

      const { nombre, alumnoId, objetivo, fechaInicio, semanas } = result.data;

      // Un solo create anidado: Prisma lo hace en una transaccion.
      const rutina = await prisma.rutina.create({
        data: {
          nombre,
          objetivo,
          fechaInicio: parseFechaIso(fechaInicio)!,
          alumno: { connect: { id: alumnoId } },
          semanas: { create: semanasCreate(semanas) },
        },
        include: rutinaInclude,
      });

      return NextResponse.json(rutinaToDto(rutina), { status: 201 });
    },
    // connect a un alumno o ejercicio inexistente llega como P2025 (registro relacionado no encontrado).
    { notFound: RUTINA_REFERENCIA_INVALIDA, fk: RUTINA_REFERENCIA_INVALIDA }
  );
}
