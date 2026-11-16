import type { OrigenError } from "@/generated/prisma/client";
import { prisma } from "@/lib/prismaClient";

// Registro de errores inesperados en la tabla `error_logs` (pantalla Logs, solo el
// administrador global). Registrar nunca debe romper la peticion que fallo: si no se
// puede guardar, se deja en la consola del servidor y se sigue.

/** Headers que agrega `src/proxy.ts` a cada /api/*, para saber que peticion fallo. */
export const HEADER_METODO = "x-gt-metodo";
export const HEADER_RUTA = "x-gt-ruta";

/** Los resueltos se borran despues de este plazo. */
const DIAS_RETENCION = 90;
const HORA = 60 * 60_000;

const LARGO_MAXIMO = { corto: 500, mensaje: 2000, stack: 10_000 };

export interface ErrorARegistrar {
  origen: OrigenError;
  mensaje: string;
  stack?: string | null;
  metodo?: string | null;
  ruta?: string | null;
  status?: number | null;
  usuarioEmail?: string | null;
  navegador?: string | null;
}

const recortar = (texto: string | null | undefined, largo: number) => (texto ? texto.slice(0, largo) : null);

let ultimaLimpieza = 0;

/** Borra los resueltos viejos. Corre como mucho una vez por hora por instancia. */
async function limpiarResueltosViejos(): Promise<void> {
  if (Date.now() - ultimaLimpieza < HORA) return;
  ultimaLimpieza = Date.now();
  const limite = new Date(Date.now() - DIAS_RETENCION * 24 * HORA);
  await prisma.errorLog.deleteMany({ where: { resuelto: true, resueltoEn: { lt: limite } } });
}

export async function registrarError(error: ErrorARegistrar): Promise<void> {
  try {
    await prisma.errorLog.create({
      data: {
        origen: error.origen,
        mensaje: recortar(error.mensaje, LARGO_MAXIMO.mensaje) || "(sin mensaje)",
        stack: recortar(error.stack, LARGO_MAXIMO.stack),
        metodo: recortar(error.metodo, 10),
        ruta: recortar(error.ruta, LARGO_MAXIMO.corto),
        status: error.status ?? null,
        usuarioEmail: recortar(error.usuarioEmail, LARGO_MAXIMO.corto),
        navegador: recortar(error.navegador, LARGO_MAXIMO.corto),
      },
    });
    await limpiarResueltosViejos();
  } catch (fallo) {
    console.error("[error-log] No se pudo registrar el error:", fallo);
  }
}

/** Mensaje y stack de cualquier cosa que se haya tirado. */
export function describirError(error: unknown): { mensaje: string; stack: string | null } {
  if (error instanceof Error) return { mensaje: `${error.name}: ${error.message}`, stack: error.stack ?? null };
  try {
    return { mensaje: typeof error === "string" ? error : JSON.stringify(error), stack: null };
  } catch {
    return { mensaje: String(error), stack: null };
  }
}
