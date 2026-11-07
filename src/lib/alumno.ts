import type { AlumnoRequestDTO, AlumnoRowDTO } from "@/types/Alumno";
import type { Alumno } from "@/generated/prisma/client";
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

  const telefono = obtenerValor(body.telefono) || null;
  const email = obtenerValor(body.email) || null;

  const errors: string[] = [];

  if (!nombre) errors.push(`Nombre: ${REQUERIDO}`);
  if (!apellido) errors.push(`Apellido: ${REQUERIDO}`);
  if (!nroDocumento) errors.push(`Nro. de documento: ${REQUERIDO}`);

  if (email && !email.includes("@")) {
    errors.push(`Email: ${FORMATO_INVALIDO}`);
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
    activo: typeof body.activo === "boolean" ? body.activo : true,
  };

  return { data };
}

export function alumnoToDto(row: Alumno): AlumnoRowDTO {
  return {
    id: row.id,
    nombre: row.nombre,
    apellido: row.apellido,
    nroDocumento: row.nroDocumento,
    telefono: row.telefono,
    email: row.email,
    activo: row.activo
  };
}