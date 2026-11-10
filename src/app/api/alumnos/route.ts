import { Prisma } from "@/generated/prisma/client";
import { alumnoRowInclude, alumnoToDto, normalizarDocumento, parseAlumnoBody } from "@/lib/alumno";
import { ApiError, withHandler } from "@/lib/authz";
import { hoy } from "@/lib/formato";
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

    const planId = Number(searchParams.get('planId'));
    if (Number.isInteger(planId) && planId > 0)
      where.planes = { some: { planId, fechaHasta: null } };

    if (q) {
      const nroDocumento = normalizarDocumento(q);

      where.OR = [
        { nombre: { contains: q, mode: 'insensitive' } },
        { apellido: { contains: q, mode: "insensitive" } },
        ...(nroDocumento ? [{ nroDocumento: { contains: nroDocumento } }] : [])
      ];
    }

    const orderBy: Prisma.AlumnoOrderByWithRelationInput[] = [
      { apellido: 'desc' },
      { nombre: 'desc' }
    ];

    const pagination = parsePageParams(searchParams);
    if (pagination) {
      const [alumnos, total] = await Promise.all([
        prisma.alumno.findMany({ where, include: alumnoRowInclude, orderBy, skip: pagination.skip, take: pagination.take }),
        prisma.alumno.count({ where })
      ]);
  
      return NextResponse.json(pagedResponse(alumnos.map(alumnoToDto), total, pagination));
    }

    const alumnos = await prisma.alumno.findMany({
      where,
      include: alumnoRowInclude,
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

      const { planId, ...datos } = result.data;

      if (planId !== null) {
        const plan = await prisma.plan.findUnique({ where: { id: planId }, select: { activo: true } });
        if (!plan?.activo) throw new ApiError(400, ["El plan elegido no existe o está inactivo."]);
      }

      const alumno = await prisma.alumno.create({
        data: {
          ...datos,
          ...(planId !== null ? { planes: { create: { planId, fechaDesde: hoy() } } } : {})
        },
        include: alumnoRowInclude
      });

      return NextResponse.json(
        alumnoToDto(alumno),
        { status: 201 }
      )
    },
    { unique: DATO_EXISTENTE }
  )
}