export interface PagoRowDTO {
  id: number
  alumnoId: number
  alumnoNombre: string
  alumnoApellido: string
  alumnoDocumento: string
  planNombre: string
  monto: number
  /** Fechas sin hora, en formato "YYYY-MM-DD" (ver src/lib/formato.ts). */
  fechaPago: string
  periodoDesde: string
  /** Hasta cuando cubre el pago: es el vencimiento de la cuota. */
  periodoHasta: string
  medio: string | null
}

/** Totales de los pagos registrados en el mes en curso (hora de Argentina). */
export interface PagosResumenMesDTO {
  /** "YYYY-MM" del mes en curso. */
  mes: string
  /** Suma de los montos cobrados en el mes. */
  ingresos: number
  cantidad: number
}

export interface PagosFiltro {
  page: number
  pageSize: number
  /** Nombre, apellido o documento del alumno. */
  q?: string
  planId?: string | null
  fechaDesde?: string | null
  fechaHasta?: string | null
  venceDesde?: string | null
  venceHasta?: string | null
}
