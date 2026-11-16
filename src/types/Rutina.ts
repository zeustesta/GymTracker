// DTOs de rutinas. Tablas en prisma/schema.prisma (Rutina, RutinaSemana, RutinaDia,
// RutinaEjercicio); API en src/app/api/rutinas.
//
// Estructura de una rutina (ver rutinaEjemplo.xlsx):
//   Rutina -> Semanas (paneles) -> Dias (solapas) -> Bloques -> Ejercicios
// En la base el bloque es una columna de RutinaEjercicio, no una tabla.

export const DIAS_SEMANA = [
  { value: "LUNES", label: "Lunes" },
  { value: "MARTES", label: "Martes" },
  { value: "MIERCOLES", label: "Miércoles" },
  { value: "JUEVES", label: "Jueves" },
  { value: "VIERNES", label: "Viernes" },
  { value: "SABADO", label: "Sábado" },
] as const;

export type DiaSemana = (typeof DIAS_SEMANA)[number]["value"];

/** Tope de semanas por rutina (lo valida la API). */
export const RUTINA_MAX_SEMANAS = 12;

/** Bloques de cada dia. Fijos por ahora; si se quieren editables, se cambia aca. */
export const BLOQUES_RUTINA = [
  { value: "ACTIVACION", label: "Activación", detalle: "Movilidad y preparación" },
  { value: "TRACCION", label: "Tracción", detalle: "Espalda y cadena posterior" },
  { value: "EMPUJE", label: "Empuje", detalle: "Pecho, hombros y piernas" },
] as const;

export type BloqueRutina = (typeof BLOQUES_RUTINA)[number]["value"];

/** Color de Mantine de cada bloque (editor y ficha). */
export const COLOR_BLOQUE: Record<BloqueRutina, string> = {
  ACTIVACION: 'yellow',
  TRACCION: 'blue',
  EMPUJE: 'grape',
};

/** Un ejercicio dentro de un bloque. Repeticiones y carga son texto libre ("15 x pierna", "3 lds"). */
export interface RutinaEjercicioDTO {
  /** Ejercicio del catalogo (obligatorio; el `null` mientras no se eligio queda solo en el form). */
  ejercicioId: number
  /** Nombre del ejercicio, para mostrar sin buscarlo en el catalogo. No se guarda: sale del catalogo. */
  ejercicioNombre: string
  series: number | null
  repeticiones: string
  carga: string
  /** Descanso, tempo, variante, etc. */
  notas: string | null
  videoUrl: string | null
  /**
   * Se hace seguido del ejercicio anterior del bloque, sin descanso (superserie).
   * Varios seguidos forman una triserie o circuito. El primero del bloque siempre es `false`.
   * La numeracion A1, A2, B1... no se guarda: se calcula al mostrar o exportar.
   */
  unidoAlAnterior: boolean
}

/** El orden de los ejercicios es el del array. */
export interface RutinaBloqueDTO {
  bloque: BloqueRutina
  ejercicios: RutinaEjercicioDTO[]
}

export interface RutinaDiaDTO {
  dia: DiaSemana
  notas: string | null
  bloques: RutinaBloqueDTO[]
}

export interface RutinaSemanaDTO {
  /** 1, 2, 3... */
  numero: number
  dias: RutinaDiaDTO[]
}

/** Fila de la grilla de rutinas. */
export interface RutinaRowDTO {
  id: number
  nombre: string
  alumnoId: number
  alumnoNombre: string
  alumnoApellido: string
  alumnoDocumento: string
  /** "YYYY-MM-DD" (ver src/lib/formato.ts). */
  fechaInicio: string
  cantidadSemanas: number
}

/** Rutina completa, para la ficha y la modificacion. */
export interface RutinaDTO extends RutinaRowDTO {
  objetivo: string | null
  semanas: RutinaSemanaDTO[]
}

export interface RutinaRequestDTO {
  nombre: string
  alumnoId: number
  objetivo: string | null
  /** "YYYY-MM-DD". */
  fechaInicio: string
  semanas: RutinaSemanaDTO[]
}

export interface RutinasFiltro {
  page: number
  pageSize: number
  /** Nombre de la rutina. */
  q?: string
  alumnoId?: string | null
}
