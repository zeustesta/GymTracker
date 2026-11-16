import type { Prisma } from "@/generated/prisma/client";
import { fechaToIso, parseFechaIso } from "@/lib/formato";
import { FORMATO_INVALIDO, REQUERIDO } from "@/lib/validationMessages";
import {
  BLOQUES_RUTINA,
  DIAS_SEMANA,
  RUTINA_MAX_SEMANAS,
  type BloqueRutina,
  type DiaSemana,
  type RutinaDTO,
  type RutinaEjercicioDTO,
  type RutinaRequestDTO,
  type RutinaRowDTO,
  type RutinaSemanaDTO,
} from "@/types/Rutina";

export const RUTINA_NO_EXISTE = "La rutina no existe.";
/** FK invalida al guardar: el alumno o algun ejercicio no existe (o se borro mientras tanto). */
export const RUTINA_REFERENCIA_INVALIDA = "El alumno o alguno de los ejercicios elegidos no existe.";

const MAX_TEXTO_CORTO = 120;
const MAX_TEXTO_LARGO = 1000;

export function esDiaSemana(valor: unknown): valor is DiaSemana {
  return DIAS_SEMANA.some((d) => d.value === valor);
}

export function esBloqueRutina(valor: unknown): valor is BloqueRutina {
  return BLOQUES_RUTINA.some((b) => b.value === valor);
}

// --- Validacion del body -------------------------------------------------------

type ParseRutinaResult = { data: RutinaRequestDTO } | { errors: string[] };

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

/** Texto opcional: '' o ausente -> null. Devuelve `undefined` si no es texto (error). */
function textoOpcional(valor: unknown): string | null | undefined {
  if (valor === undefined || valor === null) return null;
  if (typeof valor !== "string") return undefined;
  return valor.trim() || null;
}

/** Enlace http(s) valido. Lo usan la API y el formulario. */
export function esUrlWeb(valor: string): boolean {
  try {
    const url = new URL(valor);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

const labelDia = (dia: string) => DIAS_SEMANA.find((d) => d.value === dia)?.label ?? dia;
const labelBloque = (bloque: string) => BLOQUES_RUTINA.find((b) => b.value === bloque)?.label ?? bloque;

/**
 * Valida el body de alta/modificacion. Los errores de los ejercicios dicen donde estan
 * ("Semana 2 · Lunes · Tracción · Ejercicio 3: ...") porque en pantalla pueden estar ocultos.
 * El `numero` de cada semana se ignora: sale del orden del array.
 */
export function parseRutinaBody(body: unknown): ParseRutinaResult {
  if (!esObjeto(body)) return { errors: ["El body debe ser un objeto válido."] };

  const errors: string[] = [];

  const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
  if (!nombre) errors.push(`Nombre: ${REQUERIDO}`);
  else if (nombre.length > MAX_TEXTO_CORTO) errors.push(`Nombre: no puede superar los ${MAX_TEXTO_CORTO} caracteres.`);

  const alumnoId = body.alumnoId;
  if (alumnoId === undefined || alumnoId === null) errors.push(`Alumno: ${REQUERIDO}`);
  else if (typeof alumnoId !== "number" || !Number.isInteger(alumnoId) || alumnoId <= 0) errors.push(`Alumno: ${FORMATO_INVALIDO}`);

  const objetivo = textoOpcional(body.objetivo);
  if (objetivo === undefined) errors.push(`Objetivo: ${FORMATO_INVALIDO}`);
  else if (objetivo && objetivo.length > MAX_TEXTO_CORTO) errors.push(`Objetivo: no puede superar los ${MAX_TEXTO_CORTO} caracteres.`);

  const fechaInicio = typeof body.fechaInicio === "string" ? body.fechaInicio : "";
  if (!fechaInicio) errors.push(`Fecha de inicio: ${REQUERIDO}`);
  else if (!parseFechaIso(fechaInicio)) errors.push(`Fecha de inicio: ${FORMATO_INVALIDO}`);

  const semanas: RutinaSemanaDTO[] = [];

  if (!Array.isArray(body.semanas) || body.semanas.length === 0) {
    errors.push("La rutina tiene que tener al menos una semana.");
  } else if (body.semanas.length > RUTINA_MAX_SEMANAS) {
    errors.push(`La rutina no puede tener más de ${RUTINA_MAX_SEMANAS} semanas.`);
  } else {
    body.semanas.forEach((semanaRaw, s) => {
      const lugarSemana = `Semana ${s + 1}`;
      const dias: RutinaSemanaDTO["dias"] = [];
      const diasVistos = new Set<string>();
      const diasRaw = esObjeto(semanaRaw) && Array.isArray(semanaRaw.dias) ? semanaRaw.dias : null;

      if (!diasRaw) {
        errors.push(`${lugarSemana}: ${FORMATO_INVALIDO}`);
        return;
      }

      diasRaw.forEach((diaRaw) => {
        if (!esObjeto(diaRaw) || !esDiaSemana(diaRaw.dia) || diasVistos.has(diaRaw.dia)) {
          errors.push(`${lugarSemana}: día ${FORMATO_INVALIDO.toLowerCase()} o repetido.`);
          return;
        }
        diasVistos.add(diaRaw.dia);
        const lugarDia = `${lugarSemana} · ${labelDia(diaRaw.dia)}`;

        const notasDia = textoOpcional(diaRaw.notas);
        if (notasDia === undefined) errors.push(`${lugarDia} · Notas: ${FORMATO_INVALIDO}`);
        else if (notasDia && notasDia.length > MAX_TEXTO_LARGO) errors.push(`${lugarDia} · Notas: no puede superar los ${MAX_TEXTO_LARGO} caracteres.`);

        const bloques: RutinaSemanaDTO["dias"][number]["bloques"] = [];
        const bloquesVistos = new Set<string>();
        const bloquesRaw = Array.isArray(diaRaw.bloques) ? diaRaw.bloques : [];

        bloquesRaw.forEach((bloqueRaw) => {
          if (!esObjeto(bloqueRaw) || !esBloqueRutina(bloqueRaw.bloque) || bloquesVistos.has(bloqueRaw.bloque)) {
            errors.push(`${lugarDia}: bloque ${FORMATO_INVALIDO.toLowerCase()} o repetido.`);
            return;
          }
          bloquesVistos.add(bloqueRaw.bloque);
          const lugarBloque = `${lugarDia} · ${labelBloque(bloqueRaw.bloque)}`;
          const ejerciciosRaw = Array.isArray(bloqueRaw.ejercicios) ? bloqueRaw.ejercicios : [];

          const ejercicios = ejerciciosRaw.flatMap((ejercicioRaw, e): RutinaEjercicioDTO[] => {
            const lugar = `${lugarBloque} · Ejercicio ${e + 1}`;
            if (!esObjeto(ejercicioRaw)) {
              errors.push(`${lugar}: ${FORMATO_INVALIDO}`);
              return [];
            }

            const erroresAntes = errors.length;
            const { ejercicioId, series } = ejercicioRaw;

            if (ejercicioId === undefined || ejercicioId === null) errors.push(`${lugar}: elegí un ejercicio.`);
            else if (typeof ejercicioId !== "number" || !Number.isInteger(ejercicioId) || ejercicioId <= 0) errors.push(`${lugar}: ${FORMATO_INVALIDO}`);

            if (series !== undefined && series !== null && (typeof series !== "number" || !Number.isInteger(series) || series < 1 || series > 99))
              errors.push(`${lugar} · Series: tiene que ser un número entre 1 y 99.`);

            const repeticiones = typeof ejercicioRaw.repeticiones === "string" ? ejercicioRaw.repeticiones.trim() : "";
            const carga = typeof ejercicioRaw.carga === "string" ? ejercicioRaw.carga.trim() : "";
            if (repeticiones.length > MAX_TEXTO_CORTO) errors.push(`${lugar} · Repeticiones: demasiado largo.`);
            if (carga.length > MAX_TEXTO_CORTO) errors.push(`${lugar} · Carga: demasiado largo.`);

            const notas = textoOpcional(ejercicioRaw.notas);
            if (notas === undefined) errors.push(`${lugar} · Notas: ${FORMATO_INVALIDO}`);
            else if (notas && notas.length > MAX_TEXTO_LARGO) errors.push(`${lugar} · Notas: no puede superar los ${MAX_TEXTO_LARGO} caracteres.`);

            const videoUrl = textoOpcional(ejercicioRaw.videoUrl);
            if (videoUrl === undefined || (videoUrl && !esUrlWeb(videoUrl)))
              errors.push(`${lugar} · Video: tiene que ser un enlace que empiece con https://`);

            if (errors.length > erroresAntes) return [];

            return [{
              ejercicioId: ejercicioId as number,
              // No se guarda: lo completa la respuesta con el nombre del catalogo.
              ejercicioNombre: "",
              series: (series as number | null | undefined) ?? null,
              repeticiones,
              carga,
              notas: notas ?? null,
              videoUrl: videoUrl ?? null,
              // El primero del bloque nunca esta unido a nada.
              unidoAlAnterior: e > 0 && ejercicioRaw.unidoAlAnterior === true,
            }];
          });

          bloques.push({ bloque: bloqueRaw.bloque, ejercicios });
        });

        dias.push({ dia: diaRaw.dia, notas: notasDia ?? null, bloques });
      });

      semanas.push({ numero: s + 1, dias });
    });
  }

  if (errors.length > 0) return { errors };

  return {
    data: {
      nombre,
      alumnoId: alumnoId as number,
      objetivo: objetivo ?? null,
      fechaInicio,
      semanas,
    },
  };
}

// --- Escritura ------------------------------------------------------------------

/**
 * Contenido de la rutina en el formato de `create` anidado de Prisma. Se guardan todas
 * las semanas, pero solo los dias con ejercicios o notas; el orden sale del array.
 */
export function semanasCreate(semanas: RutinaSemanaDTO[]): Prisma.RutinaSemanaCreateWithoutRutinaInput[] {
  return semanas.map((semana, s) => ({
    numero: s + 1,
    dias: {
      create: semana.dias
        .filter((dia) => dia.notas || dia.bloques.some((bloque) => bloque.ejercicios.length > 0))
        .map((dia) => ({
          dia: dia.dia,
          notas: dia.notas,
          ejercicios: {
            create: dia.bloques.flatMap((bloque) =>
              bloque.ejercicios.map((ejercicio, e) => ({
                bloque: bloque.bloque,
                orden: e + 1,
                ejercicio: { connect: { id: ejercicio.ejercicioId } },
                series: ejercicio.series,
                repeticiones: ejercicio.repeticiones,
                carga: ejercicio.carga,
                notas: ejercicio.notas,
                videoUrl: ejercicio.videoUrl,
                unidoAlAnterior: ejercicio.unidoAlAnterior,
              })),
            ),
          },
        })),
    },
  }));
}

// --- Lectura --------------------------------------------------------------------

const alumnoSelect = { select: { nombre: true, apellido: true, nroDocumento: true } } as const;

/** Lo que necesita una fila de la grilla. */
export const rutinaRowInclude = {
  alumno: alumnoSelect,
  _count: { select: { semanas: true } },
} satisfies Prisma.RutinaInclude;

/** La rutina completa, con el nombre de cada ejercicio del catalogo. */
export const rutinaInclude = {
  alumno: alumnoSelect,
  semanas: {
    orderBy: { numero: "asc" },
    include: {
      dias: {
        include: {
          ejercicios: {
            orderBy: { orden: "asc" },
            include: { ejercicio: { select: { nombre: true } } },
          },
        },
      },
    },
  },
} satisfies Prisma.RutinaInclude;

type RutinaRow = Prisma.RutinaGetPayload<{ include: typeof rutinaRowInclude }>;
type RutinaCompleta = Prisma.RutinaGetPayload<{ include: typeof rutinaInclude }>;

function filaBase(row: Omit<RutinaRow, "_count"> | RutinaCompleta, cantidadSemanas: number): RutinaRowDTO {
  return {
    id: row.id,
    nombre: row.nombre,
    alumnoId: row.alumnoId,
    alumnoNombre: row.alumno.nombre,
    alumnoApellido: row.alumno.apellido,
    alumnoDocumento: row.alumno.nroDocumento,
    fechaInicio: fechaToIso(row.fechaInicio),
    cantidadSemanas,
  };
}

export function rutinaToRowDto(row: RutinaRow): RutinaRowDTO {
  return filaBase(row, row._count.semanas);
}

/**
 * Rutina completa. Devuelve siempre los 6 dias y los 3 bloques de cada semana (vacios
 * si no tienen nada), que es la forma que espera el formulario.
 */
export function rutinaToDto(row: RutinaCompleta): RutinaDTO {
  return {
    ...filaBase(row, row.semanas.length),
    objetivo: row.objetivo,
    semanas: row.semanas.map((semana) => ({
      numero: semana.numero,
      dias: DIAS_SEMANA.map(({ value: dia }) => {
        const guardado = semana.dias.find((d) => d.dia === dia);
        return {
          dia,
          notas: guardado?.notas ?? null,
          bloques: BLOQUES_RUTINA.map(({ value: bloque }) => ({
            bloque,
            ejercicios: (guardado?.ejercicios ?? [])
              .filter((ejercicio) => ejercicio.bloque === bloque)
              .map((ejercicio, e) => ({
                ejercicioId: ejercicio.ejercicioId,
                ejercicioNombre: ejercicio.ejercicio.nombre,
                series: ejercicio.series,
                repeticiones: ejercicio.repeticiones,
                carga: ejercicio.carga,
                notas: ejercicio.notas,
                videoUrl: ejercicio.videoUrl,
                unidoAlAnterior: e > 0 && ejercicio.unidoAlAnterior,
              })),
          })),
        };
      }),
    })),
  };
}
