import { Prisma } from "@/generated/prisma/client";
import { alumnoToDto, normalizarDocumento, parseAlumnoBody } from "@/lib/alumno";
import { withHandler } from "@/lib/authz";
import { pagedResponse, parsePageParams } from "@/lib/pagination";
import { prisma } from "@/lib/prismaClient";
import { DATO_EXISTENTE } from "@/lib/validationMessages";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  return withHandler(async () => {
    const searchParams = req.nextUrl.searchParams;

    const q = searchParams.get('q')?.trim();
    const activoParam = searchParams.get('activo');

    const where: Prisma.AlumnoWhereInput = {};

    if (activoParam === 'true' || activoParam === 'false')
      where.activo = activoParam === 'true';

    if (q) {
      const nroDocumento = normalizarDocumento(q);

      where.OR = [
        { nombre: { contains: q, mode: 'insensitive' } },
        { apellido: { contains: q, mode: "insensitive" } },
        ...(nroDocumento ? [{ nroDocumento: { contains: nroDocumento } }] : [])
      ];
    }

    const orderBy: Prisma.AlumnoOrderByWithRelationInput[] = [
      { apellido: 'asc' },
      { nombre: 'asc' }
    ];

    const pagination = parsePageParams(searchParams);
    if (pagination) {
      const [alumnos, total] = await Promise.all([
        prisma.alumno.findMany({ where, orderBy, skip: pagination.skip, take: pagination.take }),
        prisma.alumno.count({ where })
      ]);
  
      return NextResponse.json(pagedResponse(alumnos.map(alumnoToDto), total, pagination));
    }

    const alumnos = await prisma.alumno.findMany({
      where,
      orderBy
    })

    return NextResponse.json(alumnos.map(alumnoToDto));
  });
}

export async function POST(req: NextRequest) {
  return withHandler(
    async () => {
      const body = await req.json().catch(() => null);
      const result = parseAlumnoBody(body);

      if ('errors' in result) {
        return NextResponse.json(
          { Errors: result.errors },
          { status: 400 }
        );
      }

      const alumno = await prisma.alumno.create({ data: result.data });

      return NextResponse.json(
        alumnoToDto(alumno),
        { status: 201 }
      )
    },
    { unique: DATO_EXISTENTE }
  )
}