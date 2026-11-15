import { OBSERVACIONES_MAX, type AlumnoRequestDTO, type AlumnoRowDTO } from "@/types/Alumno";
import type { Prisma } from "@/generated/prisma/client";
import { FORMATO_INVALIDO, REQUERIDO } from "./validationMessages";

type ParseAlumnoResult = | { data: AlumnoRequestDTO } | { errors: string[] }

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function obtenerValor(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

export function normalizarDocumento(valor: string): string {
  return valor.replaceAll(/[.\s-]/g, '');
}

export function parseAlumnoBody(body: unknown): ParseAlumnoResult {
  if (!esObjeto(body))
    return { errors: ["El body debe ser un objeto válido."] }

  const nombre = obtenerValor(body.nombre);
  const apellido = obtenerValor(body.apellido);
  const nroDocumento = normalizarDocumento(obtenerValor(body.nroDocumento));

  const telefono = obtenerValor(body.telefono);
  const email = obtenerValor(body.email) || null;
  const observaciones = obtenerValor(body.observaciones) || null;

  const errors: string[] = [];

  if (!nombre) errors.push(`Nombre: ${REQUERIDO}`);
  if (!apellido) errors.push(`Apellido: ${REQUERIDO}`);
  if (!nroDocumento) errors.push(`Nro. de documento: ${REQUERIDO}`);
  if (!telefono) errors.push(`Teléfono: ${REQUERIDO}`);

  if (email && !email.includes("@")) {
    errors.push(`Email: ${FORMATO_INVALIDO}`);
  }

  if (observaciones && observaciones.length > OBSERVACIONES_MAX) {
    errors.push(`Observaciones: no puede superar los ${OBSERVACIONES_MAX} caracteres.`);
  }

  const planId = body.planId ?? null;
  if (planId !== null && (typeof planId !== "number" || !Number.isInteger(planId) || planId <= 0)) {
    errors.push(`Plan: ${FORMATO_INVALIDO}`);
  }

  if (errors.length > 0) {
    return { errors };
  }

  const data: AlumnoRequestDTO = {
    nombre,
    apellido,
    nroDocumento,
    telefono,
    email,
    observaciones,
    activo: typeof body.activo === "boolean" ? body.activo : true,
    planId: planId as number | null,
  };

  return { data };
}

/** El plan actual es la asignacion abierta (sin `fechaHasta`). */
export const alumnoRowInclude = {
  planes: {
    where: { fechaHasta: null },
    orderBy: { fechaDesde: "desc" },
    take: 1,
    include: { plan: { select: { nombre: true } } },
  },
} satisfies Prisma.AlumnoInclude;

type AlumnoRow = Prisma.AlumnoGetPayload<{ include: typeof alumnoRowInclude }>;

export function alumnoToDto(row: AlumnoRow): AlumnoRowDTO {
  const asignacion = row.planes[0];

  return {
    id: row.id,
    nombre: row.nombre,
    apellido: row.apellido,
    nroDocumento: row.nroDocumento,
    telefono: row.telefono,
    email: row.email,
    observaciones: row.observaciones,
    activo: row.activo,
    planId: asignacion?.planId ?? null,
    planNombre: asignacion?.plan.nombre ?? null,
  };
}