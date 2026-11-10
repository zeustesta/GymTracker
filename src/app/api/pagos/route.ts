import { Prisma } from "@/generated/prisma/client";
import { normalizarDocumento } from "@/lib/alumno";
import { ApiError, requireRol, withHandler } from "@/lib/authz";
import { parseFechaIso } from "@/lib/formato";
import {
  calcularPeriodo,
  pagoRowInclude,
  pagoToDto,
  parsePagoBody,
  ultimoPagoVigente,
  ultimosPagosVigentes,
  validarFechaPago,
} from "@/lib/pago";
import { pagedResponse, parsePageParams } from "@/lib/pagination";
import { ROLES_GESTION_PAGOS } from "@/lib/permisos";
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

    // Por defecto solo los vigentes: los anulados se ven pidiendolos.
    const estado = searchParams.get('estado');
    if (estado === 'ANULADOS') where.anulado = true;
    else if (estado !== 'TODOS') where.anulado = false;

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

    const ultimos = await ultimosPagosVigentes(prisma, [...new Set(pagos.map((p) => p.alumnoId))]);

    return NextResponse.json(pagedResponse(pagos.map((p) => pagoToDto(p, ultimos.has(p.id))), total, pagination));
  });
}

/** Alta de un pago. El periodo lo calcula el servidor a partir del ultimo pago vigente. */
export async function POST(req: NextRequest) {
  return withHandler(async (session) => {
    requireRol(session, ROLES_GESTION_PAGOS);

    const body = await req.json().catch(() => null);
    const result = parsePagoBody(body, true);
    if ('errors' in result) return NextResponse.json({ Errors: result.errors }, { status: 400 });

    const { alumnoId, planId, monto, medio } = result.data;
    const fechaPago = parseFechaIso(result.data.fechaPago)!;

    const pago = await prisma.$transaction(async (tx) => {
      const alumno = await tx.alumno.findUnique({
        where: { id: alumnoId },
        select: { activo: true, planes: { where: { fechaHasta: null }, select: { planId: true } } },
      });
      if (!alumno) throw new ApiError(400, ["El alumno no existe."]);
      if (!alumno.activo) throw new ApiError(400, ["El alumno está inactivo: activalo antes de registrarle un pago."]);

      // Un plan inactivo solo se acepta si es el que el alumno ya tiene asignado.
      const plan = await tx.plan.findUnique({ where: { id: planId }, select: { activo: true } });
      const esSuPlan = alumno.planes.some((p) => p.planId === planId);
      if (!plan || (!plan.activo && !esSuPlan)) throw new ApiError(400, ["El plan elegido no existe o está inactivo."]);

      const anterior = await ultimoPagoVigente(tx, alumnoId);
      validarFechaPago(fechaPago, anterior);

      return tx.pago.create({
        data: { alumnoId, planId, monto, medio, fechaPago, ...calcularPeriodo(fechaPago, anterior?.periodoHasta ?? null) },
        include: pagoRowInclude,
      });
    });

    return NextResponse.json(pagoToDto(pago, true), { status: 201 });
  });
}
