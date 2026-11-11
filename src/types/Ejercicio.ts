export const GRUPOS_MUSCULARES = [
  { value: "PECHO", label: "Pecho" },
  { value: "ESPALDA", label: "Espalda" },
  { value: "HOMBROS", label: "Hombros" },
  { value: "BICEPS", label: "Bíceps" },
  { value: "TRICEPS", label: "Tríceps" },
  { value: "ANTEBRAZOS", label: "Antebrazos" },
  { value: "ABDOMINALES", label: "Abdominales" },
  { value: "CUADRICEPS", label: "Cuádriceps" },
  { value: "ISQUIOTIBIALES", label: "Isquiotibiales" },
  { value: "GLUTEOS", label: "Glúteos" },
  { value: "GEMELOS", label: "Gemelos" },
  { value: "ADUCTORES_ABDUCTORES", label: "Aductores / Abductores" },
  { value: "CUELLO", label: "Cuello" },
] as const;

export type GrupoMuscular = (typeof GRUPOS_MUSCULARES)[number]["value"];

export const EQUIPAMIENTOS = [
  { value: "BARRA", label: "Barra" },
  { value: "MANCUERNAS", label: "Mancuernas" },
  { value: "POLEA", label: "Polea" },
  { value: "MAQUINA", label: "Máquina" },
  { value: "PESO_CORPORAL", label: "Peso corporal" },
  { value: "KETTLEBELL", label: "Kettlebell" },
  { value: "BANDA", label: "Banda elástica" },
  { value: "BARRA_Z", label: "Barra Z" },
  { value: "PELOTA_MEDICINAL", label: "Pelota medicinal" },
  { value: "OTRO", label: "Otro" },
] as const;

export type Equipamiento = (typeof EQUIPAMIENTOS)[number]["value"];

/** Etiqueta del grupo muscular; si es un valor fuera de la lista, se muestra tal cual. */
export function grupoMuscularLabel(grupo: string): string {
  return GRUPOS_MUSCULARES.find((g) => g.value === grupo)?.label ?? grupo;
}

/** Etiqueta del equipamiento; si es un valor fuera de la lista, se muestra tal cual. */
export function equipamientoLabel(equipamiento: string): string {
  return EQUIPAMIENTOS.find((e) => e.value === equipamiento)?.label ?? equipamiento;
}

export interface EjercicioRowDTO {
  id: number
  nombre: string
  grupoMuscular: string
  equipamiento: string
  descripcion: string | null
  activo: boolean
}

export interface EjercicioRequestDTO {
  nombre: string
  grupoMuscular: GrupoMuscular
  equipamiento: Equipamiento
  descripcion: string | null
  activo: boolean
}
