export interface AlumnoRowDTO {
  id: number
  nombre: string
  apellido: string
  nroDocumento: string
  /** Obligatorio. Puede venir '' en alumnos cargados antes de que fuera obligatorio. */
  telefono: string
  email: string | null
  /** Notas libres, opcionales. */
  observaciones: string | null
  activo: boolean
  /** Plan actual del alumno. `null` si no tiene ninguno asignado. */
  planId: number | null
  planNombre: string | null
}

export interface AlumnoRequestDTO {
  nombre: string
  apellido: string
  nroDocumento: string
  telefono: string
  email: string | null
  observaciones: string | null
  activo: boolean
  planId: number | null
}

/** Largo maximo de las observaciones (lo validan el form y la API). */
export const OBSERVACIONES_MAX = 2000;
