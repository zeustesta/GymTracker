import type { EstadoVencimiento } from "@/types/Vencimiento";

/** Una cuota que vence dentro de estos dias se muestra "por vencer". */
export const DIAS_POR_VENCER = 7;

const MS_DIA = 24 * 60 * 60 * 1000;

/** Dias entre dos fechas `@db.Date` (ambas a las 00:00 UTC). */
export function diasEntre(desde: Date, hasta: Date): number {
  return Math.round((hasta.getTime() - desde.getTime()) / MS_DIA);
}

export function estadoVencimiento(dias: number | null): EstadoVencimiento {
  if (dias === null) return "SIN_PAGOS";
  if (dias < 0) return "VENCIDO";
  if (dias <= DIAS_POR_VENCER) return "POR_VENCER";
  return "AL_DIA";
}

/** Orden de la pantalla: primero lo que hay que cobrar. */
export const ORDEN_ESTADO: Record<EstadoVencimiento, number> = {
  VENCIDO: 0,
  POR_VENCER: 1,
  SIN_PAGOS: 2,
  AL_DIA: 3,
};

export const ESTADOS_VENCIMIENTO: Record<EstadoVencimiento, { label: string; color: string }> = {
  VENCIDO: { label: "Vencida", color: "red" },
  POR_VENCER: { label: "Por vencer", color: "yellow" },
  AL_DIA: { label: "Al día", color: "green" },
  SIN_PAGOS: { label: "Sin pagos", color: "gray" },
};

/** "vence hoy", "en 3 días", "hace 5 días". */
export function textoDias(dias: number | null): string {
  if (dias === null) return "—";
  if (dias === 0) return "Hoy";
  if (dias === 1) return "Mañana";
  if (dias === -1) return "Ayer";
  return dias > 0 ? `En ${dias} días` : `Hace ${-dias} días`;
}
