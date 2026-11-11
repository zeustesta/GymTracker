import { Prisma } from "@/generated/prisma/client";
import { withHandler } from "@/lib/authz";
import { EJERCICIO_EXISTENTE, ejercicioToDto, esEquipamiento, esGrupoMuscular, parseEjercicioBody } from "@/lib/ejercicio";
import { pagedResponse, parsePageParams } from "@/lib/pagination";
import { prisma } from "@/lib/prismaClient";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  return withHandler(async () => {
    const searchParams = req.nextUrl.searchParams;

    const q = searchParams.get('q')?.trim();
    const grupoMuscular = searchParams.get('grupoMuscular');
    const equipamiento = searchParams.get('equipamiento');
    const activoParam = searchParams.get('activo');

    const where: Prisma.EjercicioWhereInput = {};

    if (q) where.nombre = { contains: q, mode: 'insensitive' };
    if (esGrupoMuscular(grupoMuscular)) where.grupoMuscular = grupoMuscular;
    if (esEquipamiento(equipamiento)) where.equipamiento = equipamiento;
    if (activoParam === 'true' || activoParam === 'false')
      where.activo = activoParam === 'true';

    const orderBy: Prisma.EjercicioOrderByWithRelationInput[] = [{ grupoMuscular: 'asc' }, { nombre: 'asc' }];

    const pagination = parsePageParams(searchParams);
    if (pagination) {
      const [ejercicios, total] = await Promise.all([
        prisma.ejercicio.findMany({ where, orderBy, skip: pagination.skip, take: pagination.take }),
        prisma.ejercicio.count({ where })
      ]);

      return NextResponse.json(pagedResponse(ejercicios.map(ejercicioToDto), total, pagination));
    }

    const ejercicios = await prisma.ejercicio.findMany({ where, orderBy });

    return NextResponse.json(ejercicios.map(ejercicioToDto));
  });
}

export async function POST(req: NextRequest) {
  return withHandler(
    async () => {
      const body = await req.json().catch(() => null);
      const result = parseEjercicioBody(body);

      if ('errors' in result) {
        return NextResponse.json({ Errors: result.errors }, { status: 400 });
      }

      const ejercicio = await prisma.ejercicio.create({ data: result.data });

      return NextResponse.json(ejercicioToDto(ejercicio), { status: 201 });
    },
    { unique: EJERCICIO_EXISTENTE }
  );
}
