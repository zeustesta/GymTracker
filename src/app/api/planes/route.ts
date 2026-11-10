import { Prisma } from "@/generated/prisma/client";
import { withHandler } from "@/lib/authz";
import { hoy } from "@/lib/formato";
import { pagedResponse, parsePageParams } from "@/lib/pagination";
import { parsePlanBody, PLAN_EXISTENTE, planRowInclude, planToDto } from "@/lib/plan";
import { prisma } from "@/lib/prismaClient";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  return withHandler(async () => {
    const searchParams = req.nextUrl.searchParams;

    const q = searchParams.get('q')?.trim();
    const activoParam = searchParams.get('activo');

    const where: Prisma.PlanWhereInput = {};

    if (activoParam === 'true' || activoParam === 'false')
      where.activo = activoParam === 'true';

    if (q) where.nombre = { contains: q, mode: 'insensitive' };

    const orderBy: Prisma.PlanOrderByWithRelationInput = { nombre: 'asc' };
    const include = planRowInclude();

    const pagination = parsePageParams(searchParams);
    if (pagination) {
      const [planes, total] = await Promise.all([
        prisma.plan.findMany({ where, include, orderBy, skip: pagination.skip, take: pagination.take }),
        prisma.plan.count({ where })
      ]);

      return NextResponse.json(pagedResponse(planes.map(planToDto), total, pagination));
    }

    const planes = await prisma.plan.findMany({ where, include, orderBy });

    return NextResponse.json(planes.map(planToDto));
  });
}

export async function POST(req: NextRequest) {
  return withHandler(
    async () => {
      const body = await req.json().catch(() => null);
      const result = parsePlanBody(body);

      if ('errors' in result) {
        return NextResponse.json({ Errors: result.errors }, { status: 400 });
      }

      const { nombre, activo, precio } = result.data;

      const plan = await prisma.plan.create({
        data: {
          nombre,
          activo,
          precios: { create: { precio, vigenteDesde: hoy() } }
        },
        include: planRowInclude()
      });

      return NextResponse.json(planToDto(plan), { status: 201 });
    },
    { unique: PLAN_EXISTENTE }
  );
}
