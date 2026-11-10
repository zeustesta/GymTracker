import { withHandler } from "@/lib/authz";
import { fechaToIso, hoy } from "@/lib/formato";
import { prisma } from "@/lib/prismaClient";
import type { PagosResumenMesDTO } from "@/types/Pago";
import { NextResponse } from "next/server";

/** Ingresos del mes en curso: pagos con `fechaPago` dentro del mes (hora de Argentina). */
export async function GET() {
  return withHandler(async () => {
    const fechaHoy = hoy();
    const desde = new Date(Date.UTC(fechaHoy.getUTCFullYear(), fechaHoy.getUTCMonth(), 1));
    const hasta = new Date(Date.UTC(fechaHoy.getUTCFullYear(), fechaHoy.getUTCMonth() + 1, 1));

    const resultado = await prisma.pago.aggregate({
      where: { fechaPago: { gte: desde, lt: hasta } },
      _sum: { monto: true },
      _count: true,
    });

    const resumen: PagosResumenMesDTO = {
      mes: fechaToIso(desde).slice(0, 7),
      ingresos: resultado._sum.monto?.toNumber() ?? 0,
      cantidad: resultado._count,
    };

    return NextResponse.json(resumen);
  });
}
