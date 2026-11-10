import { ApiError, leerId, requireRol, withHandler } from "@/lib/authz";
import { fechaToIso, parseFechaIso } from "@/lib/formato";
import {
  calcularPeriodo,
  PAGO_NO_EXISTE,
  pagoRowInclude,
  pagoToDto,
  parsePagoBody,
  ultimoPagoVigente,
  validarFechaPago,
} from "@/lib/pago";
import { ROLES_GESTION_PAGOS } from "@/lib/permisos";
import { prisma } from "@/lib/prismaClient";
import { NextRequest, NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  return withHandler(async () => {
    const id = await leerId(params, PAGO_NO_EXISTE);

    const pago = await prisma.pago.findUnique({ where: { id }, include: pagoRowInclude });
    if (!pago) throw new ApiError(404, [PAGO_NO_EXISTE]);

    const ultimo = await ultimoPagoVigente(prisma, pago.alumnoId);
    return NextResponse.json(pagoToDto(pago, ultimo?.id === pago.id));
  });
}

/**
 * Modificacion: monto, medio y fecha. El alumno y el plan no cambian (para eso se
 * anula y se carga de nuevo). La fecha solo se puede cambiar en el ultimo pago
 * vigente del alumno, y recalcula el periodo.
 */
export async function PUT(req: NextRequest, { params }: Params) {
  return withHandler(async (session) => {
    requireRol(session, ROLES_GESTION_PAGOS);

    const id = await leerId(params, PAGO_NO_EXISTE);
    const body = await req.json().catch(() => null);
    const result = parsePagoBody(body, false);
    if ('errors' in result) return NextResponse.json({ Errors: result.errors }, { status: 400 });

    const { monto, medio } = result.data;
    const fechaPago = parseFechaIso(result.data.fechaPago)!;

    const pago = await prisma.$transaction(async (tx) => {
      const actual = await tx.pago.findUnique({
        where: { id },
        select: { alumnoId: true, anulado: true, fechaPago: true },
      });
      if (!actual) throw new ApiError(404, [PAGO_NO_EXISTE]);
      if (actual.anulado) throw new ApiError(400, ["El pago está anulado: no se puede modificar."]);

      let periodo = {};
      if (fechaToIso(fechaPago) !== fechaToIso(actual.fechaPago)) {
        const ultimo = await ultimoPagoVigente(tx, actual.alumnoId);
        if (ultimo?.id !== id) {
          throw new ApiError(400, ["Solo se puede cambiar la fecha del último pago del alumno. Si hace falta, anulá los posteriores."]);
        }
        const anterior = await ultimoPagoVigente(tx, actual.alumnoId, id);
        validarFechaPago(fechaPago, anterior);
        periodo = { fechaPago, ...calcularPeriodo(fechaPago, anterior?.periodoHasta ?? null) };
      }

      return tx.pago.update({
        where: { id },
        data: { monto, medio, ...periodo },
        include: pagoRowInclude,
      });
    });

    const ultimo = await ultimoPagoVigente(prisma, pago.alumnoId);
    return NextResponse.json(pagoToDto(pago, ultimo?.id === pago.id));
  }, { notFound: PAGO_NO_EXISTE });
}
