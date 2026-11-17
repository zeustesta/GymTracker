import { ApiError, leerId, requireRol, withHandler } from "@/lib/authz";
import { PAGO_NO_EXISTE, pagoRowInclude, pagoToDto, ultimoPagoVigente } from "@/lib/pago";
import { ROLES_ANULACION_PAGOS } from "@/lib/permisos";
import { prisma } from "@/lib/prismaClient";
import { REQUERIDO } from "@/lib/validationMessages";
import { NextRequest, NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

const MOTIVO_MAXIMO = 500;

/**
 * Anulacion logica: el pago queda guardado y marcado (fecha, usuario y motivo).
 * Vencimientos e ingresos ignoran los anulados, asi que el alumno vuelve solo al
 * estado de su pago anterior y el monto deja de sumar. Solo se anula el ultimo
 * pago vigente del alumno (para no dejar huecos en los periodos) y no se puede
 * deshacer. Solo el Administrador: los profesores no pueden anular.
 */
export async function POST(req: NextRequest, { params }: Params) {
  return withHandler(async (session) => {
    requireRol(session, ROLES_ANULACION_PAGOS);

    const id = await leerId(params, PAGO_NO_EXISTE);
    const body = await req.json().catch(() => null);
    const motivo = typeof body?.motivo === "string" ? body.motivo.trim() : "";
    if (!motivo) return NextResponse.json({ Errors: [`Motivo: ${REQUERIDO}`] }, { status: 400 });
    if (motivo.length > MOTIVO_MAXIMO)
      return NextResponse.json({ Errors: [`Motivo: máximo ${MOTIVO_MAXIMO} caracteres.`] }, { status: 400 });

    const pago = await prisma.$transaction(async (tx) => {
      const actual = await tx.pago.findUnique({ where: { id }, select: { alumnoId: true, anulado: true } });
      if (!actual) throw new ApiError(404, [PAGO_NO_EXISTE]);
      if (actual.anulado) throw new ApiError(400, ["El pago ya está anulado."]);

      const ultimo = await ultimoPagoVigente(tx, actual.alumnoId);
      if (ultimo?.id !== id) {
        throw new ApiError(400, ["Solo se puede anular el último pago vigente del alumno."]);
      }

      return tx.pago.update({
        where: { id },
        data: { anulado: true, anuladoEn: new Date(), anuladoPorId: session.userId, motivoAnulacion: motivo },
        include: pagoRowInclude,
      });
    });

    return NextResponse.json(pagoToDto(pago, false));
  }, { notFound: PAGO_NO_EXISTE });
}
