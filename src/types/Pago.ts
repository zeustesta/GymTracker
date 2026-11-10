export const MEDIOS_PAGO = [
  { value: "EFECTIVO", label: "Efectivo" },
  { value: "TRANSFERENCIA", label: "Transferencia" },
  { value: "TARJETA", label: "Tarjeta" },
] as const;

export type MedioPago = (typeof MEDIOS_PAGO)[number]["value"];

export const MEDIO_PAGO_DEFAULT: MedioPago = "EFECTIVO";

/** Etiqueta del medio de pago; si es un valor viejo fuera de la lista, se muestra tal cual. */
export function medioPagoLabel(medio: string | null): string {
  if (!medio) return "—";
  return MEDIOS_PAGO.find((m) => m.value === medio)?.label ?? medio;
}

export interface PagoRowDTO {
  id: number
  alumnoId: number
  alumnoNombre: string
  alumnoApellido: string
  alumnoDocumento: string
  planId: number
  planNombre: string
  monto: number
  /** Fechas sin hora, en formato "YYYY-MM-DD" (ver src/lib/formato.ts). */
  fechaPago: string
  periodoDesde: string
  /** Hasta cuando cubre el pago: es el vencimiento de la cuota. */
  periodoHasta: string
  medio: string | null
  anulado: boolean
  /** Fecha y hora ISO de la anulacion. */
  anuladoEn: string | null
  anuladoPor: string | null
  motivoAnulacion: string | null
  /**
   * Es el ultimo pago vigente (no anulado) del alumno: solo ese se puede anular
   * y cambiarle la fecha, para no dejar huecos en los periodos.
   */
  esUltimo: boolean
}

/** Alta y modificacion. En la modificacion `alumnoId` y `planId` se ignoran (no cambian). */
export interface PagoRequestDTO {
  alumnoId: number
  planId: number
  monto: number
  /** "YYYY-MM-DD". */
  fechaPago: string
  medio: MedioPago
}

export interface PagoAnularDTO {
  motivo: string
}

/** Lo que el formulario precarga y muestra para un alumno, plan y fecha. */
export interface PagoSugerenciaDTO {
  alumnoActivo: boolean
  /** Plan actual del alumno, o el pedido. `null` si no tiene ninguno. */
  planId: number | null
  /** Precio del plan vigente a la fecha del pago. */
  monto: number | null
  /** Periodo que cubriria el pago ("YYYY-MM-DD"). */
  periodoDesde: string
  periodoHasta: string
  /** Vencimiento del ultimo pago vigente anterior, si lo hay. */
  venceAnterior: string | null
}

export type EstadoPagoFiltro = "VIGENTES" | "ANULADOS" | "TODOS";

export const ESTADOS_PAGO_FILTRO: { value: EstadoPagoFiltro; label: string }[] = [
  { value: "VIGENTES", label: "Vigentes" },
  { value: "ANULADOS", label: "Anulados" },
  { value: "TODOS", label: "Todos" },
];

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
  estado?: EstadoPagoFiltro
}
