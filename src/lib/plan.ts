import type { Prisma } from "@/generated/prisma/client";
import { hoy } from "@/lib/formato";
import { FORMATO_INVALIDO, REQUERIDO } from "@/lib/validationMessages";
import type { PlanRequestDTO, PlanRowDTO } from "@/types/Plan";

export const PLAN_EXISTENTE = "Ya existe un plan con ese nombre";

/** Tope de la columna Decimal(12, 2). */
const PRECIO_MAXIMO = 9_999_999_999.99;

type ParsePlanResult = { data: PlanRequestDTO } | { errors: string[] };

export function parsePlanBody(body: unknown): ParsePlanResult {
  if (typeof body !== "object" || body === null || Array.isArray(body))
    return { errors: ["El body debe ser un objeto válido."] };

  const { nombre: nombreRaw, activo, precio } = body as Record<string, unknown>;
  const nombre = typeof nombreRaw === "string" ? nombreRaw.trim() : "";

  const errors: string[] = [];

  if (!nombre) errors.push(`Nombre: ${REQUERIDO}`);

  if (precio === null || precio === undefined || precio === "") errors.push(`Precio: ${REQUERIDO}`);
  else if (typeof precio !== "number" || !Number.isFinite(precio) || precio <= 0 || precio > PRECIO_MAXIMO)
    errors.push(`Precio: ${FORMATO_INVALIDO}`);

  if (errors.length > 0) return { errors };

  return {
    data: {
      nombre,
      activo: typeof activo === "boolean" ? activo : true,
      precio: Math.round((precio as number) * 100) / 100,
    },
  };
}

/** Trae solo el precio vigente: el ultimo cuya fecha ya llego. */
export function planRowInclude() {
  return {
    precios: {
      where: { vigenteDesde: { lte: hoy() } },
      orderBy: { vigenteDesde: "desc" },
      take: 1,
    },
  } satisfies Prisma.PlanInclude;
}

type PlanRow = Prisma.PlanGetPayload<{ include: ReturnType<typeof planRowInclude> }>;

export function planToDto(row: PlanRow): PlanRowDTO {
  return {
    id: row.id,
    nombre: row.nombre,
    activo: row.activo,
    precio: row.precios[0]?.precio.toNumber() ?? null,
  };
}
