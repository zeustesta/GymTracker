/**
 * Estado de la cuota de un alumno activo, segun el ultimo pago registrado:
 * - VENCIDO: el periodo del ultimo pago ya termino.
 * - POR_VENCER: vence hoy o en los proximos DIAS_POR_VENCER dias.
 * - AL_DIA: vence mas adelante.
 * - SIN_PAGOS: nunca pago.
 */
export type EstadoVencimiento = "VENCIDO" | "POR_VENCER" | "AL_DIA" | "SIN_PAGOS";

export interface VencimientoRowDTO {
  alumnoId: number
  nombre: string
  apellido: string
  nroDocumento: string
  telefono: string | null
  planNombre: string | null
  /** "YYYY-MM-DD" del ultimo pago, o `null` si nunca pago. */
  ultimoPago: string | null
  /** "YYYY-MM-DD": `periodoHasta` del ultimo pago. */
  vence: string | null
  /** Dias hasta el vencimiento (negativo si ya vencio). */
  dias: number | null
  estado: EstadoVencimiento
}
