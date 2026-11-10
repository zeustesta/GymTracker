import { Prisma } from "@/generated/prisma/client";
import { normalizarDocumento } from "@/lib/alumno";
import { ApiError, withHandler } from "@/lib/authz";
import { parseFechaIso } from "@/lib/formato";
import { pagoRowInclude, pagoToDto } from "@/lib/pago";
import { pagedResponse, parsePageParams } from "@/lib/pagination";
import { prisma } from "@/lib/prismaClient";
import { FORMATO_INVALIDO } from "@/lib/validationMessages";
import { NextRequest, NextResponse } from "next/server";

/** Rango de fechas de la query, o `undefined` si no viene ningun extremo. 400 si alguno es invalido. */
function leerRango(sp: URLSearchParams, desde: string, hasta: string, etiqueta: string): Prisma.DateTimeFilter | undefined {
  const leer = (param: string) => {
    const valor = sp.get(param);
    if (!valor) return undefined;

    const fecha = parseFechaIso(valor);
    if (!fecha) throw new ApiError(400, [`${etiqueta}: ${FORMATO_INVALIDO}`]);
    return fecha;
  };

  const gte = leer(desde);
  const lte = leer(hasta);

  return gte || lte ? { gte, lte } : undefined;
}

export async function GET(req: NextRequest) {
  return withHandler(async () => {
    const searchParams = req.nextUrl.searchParams;

    const where: Prisma.PagoWhereInput = {};

    const q = searchParams.get('q')?.trim();
    if (q) {
      const nroDocumento = normalizarDocumento(q);

      where.alumno = {
        OR: [
          { nombre: { contains: q, mode: 'insensitive' } },
          { apellido: { contains: q, mode: 'insensitive' } },
          ...(nroDocumento ? [{ nroDocumento: { contains: nroDocumento } }] : [])
        ]
      };
    }

    const planId = Number(searchParams.get('planId'));
    if (Number.isInteger(planId) && planId > 0) where.planId = planId;

    const fechaPago = leerRango(searchParams, 'fechaDesde', 'fechaHasta', 'Fecha de pago');
    if (fechaPago) where.fechaPago = fechaPago;

    const periodoHasta = leerRango(searchParams, 'venceDesde', 'venceHasta', 'Vencimiento');
    if (periodoHasta) where.periodoHasta = periodoHasta;

    // Siempre paginado: a diferencia de alumnos, no alimenta combos y la tabla solo crece.
    const pagination = parsePageParams(searchParams) ?? parsePageParams(new URLSearchParams({ page: '1' }))!;

    const [pagos, total] = await Promise.all([
      prisma.pago.findMany({
        where,
        include: pagoRowInclude,
        orderBy: [{ fechaPago: 'desc' }, { id: 'desc' }],
        skip: pagination.skip,
        take: pagination.take
      }),
      prisma.pago.count({ where })
    ]);

    return NextResponse.json(pagedResponse(pagos.map(pagoToDto), total, pagination));
  });
}
