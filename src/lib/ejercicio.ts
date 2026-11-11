import type { Ejercicio } from "@/generated/prisma/client";
import { FORMATO_INVALIDO, REQUERIDO } from "@/lib/validationMessages";
import {
  EQUIPAMIENTOS,
  GRUPOS_MUSCULARES,
  type EjercicioRequestDTO,
  type EjercicioRowDTO,
  type Equipamiento,
  type GrupoMuscular,
} from "@/types/Ejercicio";

export const EJERCICIO_EXISTENTE = "Ya existe un ejercicio con ese nombre";

export function esGrupoMuscular(valor: unknown): valor is GrupoMuscular {
  return GRUPOS_MUSCULARES.some((g) => g.value === valor);
}

export function esEquipamiento(valor: unknown): valor is Equipamiento {
  return EQUIPAMIENTOS.some((e) => e.value === valor);
}

type ParseEjercicioResult = { data: EjercicioRequestDTO } | { errors: string[] };

export function parseEjercicioBody(body: unknown): ParseEjercicioResult {
  if (typeof body !== "object" || body === null || Array.isArray(body))
    return { errors: ["El body debe ser un objeto válido."] };

  const { nombre: nombreRaw, grupoMuscular, equipamiento, descripcion: descripcionRaw, activo } =
    body as Record<string, unknown>;
  const nombre = typeof nombreRaw === "string" ? nombreRaw.trim() : "";
  const descripcion = typeof descripcionRaw === "string" ? descripcionRaw.trim() : "";

  const errors: string[] = [];

  if (!nombre) errors.push(`Nombre: ${REQUERIDO}`);

  if (!grupoMuscular) errors.push(`Grupo muscular: ${REQUERIDO}`);
  else if (!esGrupoMuscular(grupoMuscular)) errors.push(`Grupo muscular: ${FORMATO_INVALIDO}`);

  if (!equipamiento) errors.push(`Equipamiento: ${REQUERIDO}`);
  else if (!esEquipamiento(equipamiento)) errors.push(`Equipamiento: ${FORMATO_INVALIDO}`);

  if (descripcionRaw !== undefined && descripcionRaw !== null && typeof descripcionRaw !== "string")
    errors.push(`Descripción: ${FORMATO_INVALIDO}`);

  if (errors.length > 0) return { errors };

  return {
    data: {
      nombre,
      grupoMuscular: grupoMuscular as GrupoMuscular,
      equipamiento: equipamiento as Equipamiento,
      descripcion: descripcion || null,
      activo: typeof activo === "boolean" ? activo : true,
    },
  };
}

export function ejercicioToDto(row: Ejercicio): EjercicioRowDTO {
  return {
    id: row.id,
    nombre: row.nombre,
    grupoMuscular: row.grupoMuscular,
    equipamiento: row.equipamiento,
    descripcion: row.descripcion,
    activo: row.activo,
  };
}
