import type { Prisma } from "@/generated/prisma/client";
import { ApiError } from "@/lib/authz";
import { fechaToIso, hoy, parseFechaIso } from "@/lib/formato";
import { FORMATO_INVALIDO, REQUERIDO } from "@/lib/validationMessages";
import { MEDIOS_PAGO, type MedioPago, type PagoRequestDTO, type PagoRowDTO } from "@/types/Pago";

/** Dias que cubre cada cuota: vence a los 30 dias del inicio del periodo. */
export const DIAS_CUOTA = 30;

/** Tope de la columna Decimal(12, 2). */
const MONTO_MAXIMO = 9_999_999_999.99;

const MS_DIA = 24 * 60 * 60 * 1000;

export const PAGO_NO_EXISTE = "El pago no existe.";

export const pagoRowInclude = {
  alumno: { select: { nombre: true, apellido: true, nroDocumento: true } },
  plan: { select: { nombre: true } },
  anuladoPor: { select: { name: true, email: true } },
} satisfies Prisma.PagoInclude;

type PagoRow = Prisma.PagoGetPayload<{ include: typeof pagoRowInclude }>;

export function pagoToDto(row: PagoRow, esUltimo: boolean): PagoRowDTO {
  return {
    id: row.id,
    alumnoId: row.alumnoId,
    alumnoNombre: row.alumno.nombre,
    alumnoApellido: row.alumno.apellido,
    alumnoDocumento: row.alumno.nroDocumento,
    planId: row.planId,
    planNombre: row.plan.nombre,
    monto: row.monto.toNumber(),
    fechaPago: fechaToIso(row.fechaPago),
    periodoDesde: fechaToIso(row.periodoDesde),
    periodoHasta: fechaToIso(row.periodoHasta),
    medio: row.medio,
    anulado: row.anulado,
    anuladoEn: row.anuladoEn?.toISOString() ?? null,
    anuladoPor: row.anuladoPor ? (row.anuladoPor.name || row.anuladoPor.email) : null,
    motivoAnulacion: row.motivoAnulacion,
    esUltimo: !row.anulado && esUltimo,
  };
}

/** Cliente de Prisma o transaccion: los helpers sirven en los dos. */
type Db = Prisma.TransactionClient;

/** Ultimo pago vigente (no anulado) del alumno, opcionalmente sin contar `excluirId`. */
export function ultimoPagoVigente(db: Db, alumnoId: number, excluirId?: number) {
  return db.pago.findFirst({
    where: { alumnoId, anulado: false, ...(excluirId ? { id: { not: excluirId } } : {}) },
    orderBy: [{ periodoHasta: "desc" }, { id: "desc" }],
    select: { id: true, fechaPago: true, periodoHasta: true },
  });
}

/** Id del ultimo pago vigente de cada alumno pedido. */
export async function ultimosPagosVigentes(db: Db, alumnoIds: number[]): Promise<Set<number>> {
  if (alumnoIds.length === 0) return new Set();
  const ultimos = await db.pago.findMany({
    where: { alumnoId: { in: alumnoIds }, anulado: false },
    orderBy: [{ alumnoId: "asc" }, { periodoHasta: "desc" }, { id: "desc" }],
    distinct: ["alumnoId"],
    select: { id: true },
  });
  return new Set(ultimos.map((p) => p.id));
}

function sumarDias(fecha: Date, dias: number): Date {
  return new Date(fecha.getTime() + dias * MS_DIA);
}

/**
 * Periodo que cubre un pago. Si paga antes de que venza la cuota anterior, el
 * periodo nuevo arranca cuando termina el anterior (no pierde dias). Si paga
 * atrasado o es su primer pago, arranca el dia del pago.
 */
export function calcularPeriodo(fechaPago: Date, venceAnterior: Date | null): { periodoDesde: Date; periodoHasta: Date } {
  const periodoDesde = venceAnterior && venceAnterior > fechaPago ? venceAnterior : fechaPago;
  return { periodoDesde, periodoHasta: sumarDias(periodoDesde, DIAS_CUOTA) };
}

/** Precio del plan vigente a una fecha (el ultimo precio cuya fecha ya habia llegado). */
export async function precioDelPlan(db: Db, planId: number, fecha: Date): Promise<number | null> {
  const precio = await db.planPrecio.findFirst({
    where: { planId, vigenteDesde: { lte: fecha } },
    orderBy: { vigenteDesde: "desc" },
    select: { precio: true },
  });
  return precio?.precio.toNumber() ?? null;
}

/**
 * Valida la fecha de un pago contra el ultimo pago vigente anterior: no puede ser
 * futura ni anterior a ese pago (rompería el encadenado de los periodos).
 */
export function validarFechaPago(fechaPago: Date, anterior: { fechaPago: Date } | null): void {
  if (fechaPago > hoy()) throw new ApiError(400, ["Fecha de pago: no puede ser posterior a hoy."]);
  if (anterior && fechaPago < anterior.fechaPago) {
    throw new ApiError(400, [
      `Fecha de pago: no puede ser anterior al último pago del alumno (${fechaToIso(anterior.fechaPago).split("-").reverse().join("/")}).`,
    ]);
  }
}

type ParsePagoResult = { data: PagoRequestDTO } | { errors: string[] };

function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

/** Valida el body del alta/modificacion. `esAlta` exige alumno y plan. */
export function parsePagoBody(body: unknown, esAlta: boolean): ParsePagoResult {
  if (typeof body !== "object" || body === null || Array.isArray(body))
    return { errors: ["El body debe ser un objeto válido."] };

  const { alumnoId, planId, monto, fechaPago: fechaRaw, medio } = body as Record<string, unknown>;
  const errors: string[] = [];

  if (esAlta && !esEnteroPositivo(alumnoId)) errors.push(`Alumno: ${REQUERIDO}`);
  if (esAlta && !esEnteroPositivo(planId)) errors.push(`Plan: ${REQUERIDO}`);

  if (monto === null || monto === undefined || monto === "") errors.push(`Monto: ${REQUERIDO}`);
  else if (typeof monto !== "number" || !Number.isFinite(monto) || monto <= 0 || monto > MONTO_MAXIMO)
    errors.push(`Monto: ${FORMATO_INVALIDO}`);

  const fechaTexto = typeof fechaRaw === "string" ? fechaRaw.trim() : "";
  if (!fechaTexto) errors.push(`Fecha de pago: ${REQUERIDO}`);
  else if (!parseFechaIso(fechaTexto)) errors.push(`Fecha de pago: ${FORMATO_INVALIDO}`);

  if (!medio) errors.push(`Medio de pago: ${REQUERIDO}`);
  else if (!MEDIOS_PAGO.some((m) => m.value === medio)) errors.push(`Medio de pago: ${FORMATO_INVALIDO}`);

  if (errors.length > 0) return { errors };

  return {
    data: {
      alumnoId: esAlta ? (alumnoId as number) : 0,
      planId: esAlta ? (planId as number) : 0,
      monto: Math.round((monto as number) * 100) / 100,
      fechaPago: fechaTexto,
      medio: medio as MedioPago,
    },
  };
}
