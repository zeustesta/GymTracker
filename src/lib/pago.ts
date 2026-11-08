import type { Prisma } from "@/generated/prisma/client";
import { fechaToIso } from "@/lib/formato";
import type { PagoRowDTO } from "@/types/Pago";

export const pagoRowInclude = {
  alumno: { select: { nombre: true, apellido: true, nroDocumento: true } },
  plan: { select: { nombre: true } },
} satisfies Prisma.PagoInclude;

type PagoRow = Prisma.PagoGetPayload<{ include: typeof pagoRowInclude }>;

export function pagoToDto(row: PagoRow): PagoRowDTO {
  return {
    id: row.id,
    alumnoId: row.alumnoId,
    alumnoNombre: row.alumno.nombre,
    alumnoApellido: row.alumno.apellido,
    alumnoDocumento: row.alumno.nroDocumento,
    planNombre: row.plan.nombre,
    monto: row.monto.toNumber(),
    fechaPago: fechaToIso(row.fechaPago),
    periodoDesde: fechaToIso(row.periodoDesde),
    periodoHasta: fechaToIso(row.periodoHasta),
    medio: row.medio,
  };
}
