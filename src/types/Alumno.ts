export interface AlumnoRowDTO {
  id: number
  nombre: string
  apellido: string
  nroDocumento: string
  telefono: string | null
  email: string | null
  activo: boolean
}

export interface AlumnoRequestDTO {
  nombre: string
  apellido: string
  nroDocumento: string
  telefono: string | null
  email: string | null
  activo: boolean
}