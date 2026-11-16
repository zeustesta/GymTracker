// Factory central de query keys de React Query. Usar siempre estas funciones en
// lugar de arrays sueltos: un typo en una key hace que una invalidacion no funcione.

export const queryKeys = {
  alumnos: {
    all: () => ["alumnos"] as const,
    detail: (id: number) => ["alumnos", id] as const,
    list: (params: Record<string, unknown>) => ["alumnos", "list", params] as const,
    /** Combo de alumnos (todos, sin paginar). */
    catalogo: () => ["alumnos", "catalogo"] as const,
  },
  planes: {
    all: () => ["planes"] as const,
    detail: (id: number) => ["planes", id] as const,
    list: (params: Record<string, unknown>) => ["planes", "list", params] as const,
    /** Combo de planes (todos, sin paginar). */
    catalogo: () => ["planes", "catalogo"] as const,
  },
  ejercicios: {
    all: () => ["ejercicios"] as const,
    detail: (id: number) => ["ejercicios", id] as const,
    list: (params: Record<string, unknown>) => ["ejercicios", "list", params] as const,
  },
  rutinas: {
    all: () => ["rutinas"] as const,
    detail: (id: number) => ["rutinas", id] as const,
    list: (params: Record<string, unknown>) => ["rutinas", "list", params] as const,
  },
  pagos: {
    all: () => ["pagos"] as const,
    list: (params: Record<string, unknown>) => ["pagos", "list", params] as const,
    byAlumno: (alumnoId: number) => ["pagos", "alumno", alumnoId] as const,
    detail: (id: number) => ["pagos", "detalle", id] as const,
    /** Precarga del formulario (plan, monto y periodo) para un alumno y fecha. */
    sugerencia: (params: Record<string, unknown>) => ["pagos", "sugerencia", params] as const,
    /** Totales del mes en curso (tarjeta del inicio). */
    resumenMes: () => ["pagos", "resumen-mes"] as const,
  },
  usuarios: {
    all: () => ["usuarios"] as const,
    detail: (id: string) => ["usuarios", id] as const,
    list: (params: Record<string, unknown>) => ["usuarios", "list", params] as const,
  },
  vencimientos: {
    all: () => ["vencimientos"] as const,
  },
  logs: {
    all: () => ["logs"] as const,
    detail: (id: number) => ["logs", id] as const,
    list: (params: Record<string, unknown>) => ["logs", "list", params] as const,
  },
};
