import type { ErrorLog } from "@/generated/prisma/client";
import type { ErrorLogDTO } from "@/types/ErrorLog";

export const ERROR_LOG_NO_EXISTE = "El error no existe.";

export function errorLogToDto(row: ErrorLog): ErrorLogDTO {
  return {
    id: row.id,
    fecha: row.fecha.toISOString(),
    origen: row.origen,
    metodo: row.metodo,
    ruta: row.ruta,
    status: row.status,
    mensaje: row.mensaje,
    stack: row.stack,
    usuarioEmail: row.usuarioEmail,
    navegador: row.navegador,
    resuelto: row.resuelto,
    resueltoEn: row.resueltoEn?.toISOString() ?? null,
  };
}
