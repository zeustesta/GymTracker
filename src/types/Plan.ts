export interface PlanRowDTO {
  id: number
  nombre: string
  activo: boolean
  /** Precio vigente hoy. `null` si el plan todavia no tiene ninguno. */
  precio: number | null
}

export interface PlanRequestDTO {
  nombre: string
  activo: boolean
  precio: number
}
