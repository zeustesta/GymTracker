import { ApiError, leerId, withHandler } from "@/lib/authz";
import { hoy } from "@/lib/formato";
import { parsePlanBody, PLAN_EXISTENTE, planRowInclude, planToDto } from "@/lib/plan";
import { prisma } from "@/lib/prismaClient";
import { NO_EXISTE } from "@/lib/validationMessages";
import { NextRequest, NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  return withHandler(async () => {
    const id = await leerId(params, NO_EXISTE);

    const plan = await prisma.plan.findUnique({
      where: { id },
      include: planRowInclude()
    });

    if (!plan) throw new ApiError(404, [NO_EXISTE]);

    return NextResponse.json(planToDto(plan));
  });
}

export async function PUT(req: NextRequest, { params }: Params) {
  return withHandler(
    async () => {
      const id = await leerId(params, NO_EXISTE);
      const body = await req.json().catch(() => null);
      const result = parsePlanBody(body);

      if ('errors' in result) {
        return NextResponse.json({ Errors: result.errors }, { status: 400 });
      }

      const { nombre, activo, precio } = result.data;

      const dto = await prisma.$transaction(async (tx) => {
        const plan = await tx.plan.update({
          where: { id },
          data: { nombre, activo },
          include: planRowInclude()
        });

        const actual = planToDto(plan);
        if (actual.precio === precio) return actual;

        // Un precio nuevo no pisa el anterior: los pagos viejos conservan su historia.
        const vigenteDesde = hoy();
        await tx.planPrecio.upsert({
          where: { planId_vigenteDesde: { planId: id, vigenteDesde } },
          create: { planId: id, precio, vigenteDesde },
          update: { precio }
        });

        return { ...actual, precio };
      });

      return NextResponse.json(dto);
    },
    { notFound: NO_EXISTE, unique: PLAN_EXISTENTE }
  );
}
