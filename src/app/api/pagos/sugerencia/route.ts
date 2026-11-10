import { ApiError, withHandler } from "@/lib/authz";
import { fechaToIso, hoy, parseFechaIso } from "@/lib/formato";
import { calcularPeriodo, precioDelPlan, ultimoPagoVigente } from "@/lib/pago";
import { prisma } from "@/lib/prismaClient";
import type { PagoSugerenciaDTO } from "@/types/Pago";
import { NextRequest, NextResponse } from "next/server";

/**
 * Lo que el formulario de pago precarga y muestra: plan del alumno, precio vigente
 * del plan y periodo que cubriria el pago. Query: `alumnoId` (obligatorio),
 * `fechaPago` (default hoy), `planId` (default el del alumno) y `pagoId` (en la
 * modificacion, para no contarse a si mismo como pago anterior).
 */
export async function GET(req: NextRequest) {
  return withHandler(async () => {
    const sp = req.nextUrl.searchParams;

    const alumnoId = Number(sp.get('alumnoId'));
    if (!Number.isInteger(alumnoId) || alumnoId <= 0) throw new ApiError(400, ["Alumno: dato inválido."]);

    const fechaParam = sp.get('fechaPago');
    const fechaPago = fechaParam ? parseFechaIso(fechaParam) : hoy();
    if (!fechaPago) throw new ApiError(400, ["Fecha de pago: dato inválido."]);

    const pagoId = Number(sp.get('pagoId')) || undefined;

    const alumno = await prisma.alumno.findUnique({
      where: { id: alumnoId },
      select: { activo: true, planes: { where: { fechaHasta: null }, select: { planId: true }, take: 1 } },
    });
    if (!alumno) throw new ApiError(404, ["El alumno no existe."]);

    const planParam = Number(sp.get('planId'));
    const planId = Number.isInteger(planParam) && planParam > 0 ? planParam : alumno.planes[0]?.planId ?? null;

    const [anterior, monto] = await Promise.all([
      ultimoPagoVigente(prisma, alumnoId, pagoId),
      planId ? precioDelPlan(prisma, planId, fechaPago) : Promise.resolve(null),
    ]);

    const periodo = calcularPeriodo(fechaPago, anterior?.periodoHasta ?? null);

    const sugerencia: PagoSugerenciaDTO = {
      alumnoActivo: alumno.activo,
      planId,
      monto,
      periodoDesde: fechaToIso(periodo.periodoDesde),
      periodoHasta: fechaToIso(periodo.periodoHasta),
      venceAnterior: anterior ? fechaToIso(anterior.periodoHasta) : null,
    };

    return NextResponse.json(sugerencia);
  });
}
