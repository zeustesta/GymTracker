export interface AlumnoRowDTO {
  id: number
  nombre: string
  apellido: string
  nroDocumento: string
  telefono: string | null
  email: string | null
  activo: boolean
  /** Plan actual del alumno. `null` si no tiene ninguno asignado. */
  planId: number | null
  planNombre: string | null
}

export interface AlumnoRequestDTO {
  nombre: string
  apellido: string
  nroDocumento: string
  telefono: string | null
  email: string | null
  activo: boolean
  planId: number | null
}
