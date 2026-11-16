import { BLOQUES_RUTINA, DIAS_SEMANA, type BloqueRutina, type DiaSemana, type RutinaDTO, type RutinaRequestDTO } from "@/types/Rutina";
import { randomId } from "@mantine/hooks";
import { fechaToIso, hoy } from "@/lib/formato";
import { esUrlWeb } from "@/lib/rutina";
import { REQUERIDO } from "@/lib/validationMessages";

// Valores del formulario de rutinas. Son los DTOs con los textos vacios en '' (lo
// que manejan los inputs) y una `clave` para que React identifique cada fila.

export interface EjercicioFormValues {
  clave: string;
  ejercicioId: number | null;
  ejercicioNombre: string;
  /** NumberInput devuelve '' cuando esta vacio. */
  series: number | string;
  repeticiones: string;
  carga: string;
  notas: string;
  videoUrl: string;
  /** Superserie con el ejercicio anterior (ver `RutinaEjercicioDTO.unidoAlAnterior`). */
  unidoAlAnterior: boolean;
}

export interface BloqueFormValues {
  bloque: BloqueRutina;
  ejercicios: EjercicioFormValues[];
}

export interface DiaFormValues {
  dia: DiaSemana;
  notas: string;
  bloques: BloqueFormValues[];
}

export interface SemanaFormValues {
  clave: string;
  dias: DiaFormValues[];
}

export interface RutinaFormValues {
  nombre: string;
  /** Id del alumno como texto (es lo que maneja el combo). */
  alumnoId: string | null;
  /** "YYYY-MM-DD". */
  fechaInicio: string | null;
  objetivo: string;
  semanas: SemanaFormValues[];
}

/** Semanas con las que arranca una rutina nueva (el Excel de referencia es de 4). */
const SEMANAS_INICIALES = 4;

export function nuevoEjercicio(): EjercicioFormValues {
  return {
    clave: randomId(),
    ejercicioId: null,
    ejercicioNombre: '',
    series: 3,
    repeticiones: '15',
    carga: '',
    notas: '',
    videoUrl: '',
    unidoAlAnterior: false,
  };
}

// --- Superseries -------------------------------------------------------------
// Cada ejercicio solo sabe si esta unido al anterior. Para quitar o mover sin dejar
// marcas sueltas, se numera el grupo de cada ejercicio, se mueve la lista con ese
// numero y despues se recalculan las marcas: queda unido solo si el anterior es de
// su mismo grupo.

/** Numero de grupo de cada ejercicio: los unidos comparten el del primero. */
function numerarGrupos(ejercicios: EjercicioFormValues[]): number[] {
  let grupo = 0;
  return ejercicios.map((ejercicio, indice) => {
    if (indice === 0 || !ejercicio.unidoAlAnterior) grupo++;
    return grupo;
  });
}

function rearmar(items: { ejercicio: EjercicioFormValues; grupo: number }[]): EjercicioFormValues[] {
  return items.map(({ ejercicio, grupo }, indice) => ({
    ...ejercicio,
    unidoAlAnterior: indice > 0 && grupo === items[indice - 1].grupo,
  }));
}

/** Quita un ejercicio. Si era el primero de una superserie, el siguiente pasa a encabezarla. */
export function quitarEjercicio(ejercicios: EjercicioFormValues[], indice: number): EjercicioFormValues[] {
  const grupos = numerarGrupos(ejercicios);
  return rearmar(
    ejercicios.map((ejercicio, i) => ({ ejercicio, grupo: grupos[i] })).filter((_, i) => i !== indice),
  );
}

/** Mueve un ejercicio un lugar. Sale de su superserie: para volver a unirlo hay que hacerlo a mano. */
export function moverEjercicio(ejercicios: EjercicioFormValues[], desde: number, hasta: number): EjercicioFormValues[] {
  const grupos = numerarGrupos(ejercicios);
  const items = ejercicios.map((ejercicio, i) => ({ ejercicio, grupo: i === desde ? -1 - i : grupos[i] }));
  const [movido] = items.splice(desde, 1);
  items.splice(hasta, 0, movido);
  return rearmar(items);
}

export interface EtiquetaSuperserie {
  /** Letra de la superserie: "A", "B"... */
  letra: string;
  /** Posicion dentro de la superserie, desde 1. */
  posicion: number;
  /** Cantidad de ejercicios de la superserie. */
  cantidad: number;
}

/** Etiqueta A1, A2, B1... de cada ejercicio; `null` si no esta en una superserie. */
export function etiquetarSuperseries(ejercicios: { unidoAlAnterior: boolean }[]): (EtiquetaSuperserie | null)[] {
  const etiquetas: (EtiquetaSuperserie | null)[] = ejercicios.map(() => null);
  let letra = 0;
  let inicio = 0;

  while (inicio < ejercicios.length) {
    let fin = inicio + 1;
    while (fin < ejercicios.length && ejercicios[fin].unidoAlAnterior) fin++;

    const cantidad = fin - inicio;
    if (cantidad > 1) {
      const letraGrupo = String.fromCharCode(65 + letra++);
      for (let i = inicio; i < fin; i++) etiquetas[i] = { letra: letraGrupo, posicion: i - inicio + 1, cantidad };
    }
    inicio = fin;
  }

  return etiquetas;
}

/** `clave` aleatoria por defecto: solo para semanas que se agregan desde el navegador (ver `valoresIniciales`). */
export function nuevaSemana(clave: string = randomId()): SemanaFormValues {
  return {
    clave,
    dias: DIAS_SEMANA.map(({ value }) => ({
      dia: value,
      notas: '',
      bloques: BLOQUES_RUTINA.map((bloque) => ({ bloque: bloque.value, ejercicios: [] })),
    })),
  };
}

/** Copia de una semana con claves nuevas (para "Copiar semana anterior"). */
export function copiarSemana(semana: SemanaFormValues, clave: string): SemanaFormValues {
  return {
    clave,
    dias: semana.dias.map((dia) => ({
      ...dia,
      bloques: dia.bloques.map((bloque) => ({
        ...bloque,
        ejercicios: bloque.ejercicios.map((ejercicio) => ({ ...ejercicio, clave: randomId() })),
      })),
    })),
  };
}

export function valoresIniciales(): RutinaFormValues {
  return {
    nombre: '',
    alumnoId: null,
    // El form se renderiza primero en el servidor y despues en el navegador: los valores
    // iniciales tienen que dar lo mismo en los dos, o React avisa que el HTML no coincide.
    // - Fecha: hoy en Argentina (`hoy()`), no la zona horaria de cada maquina (el servidor corre en UTC).
    // - Claves fijas: las semanas usan la clave en los ids del Accordion; con randomId() cambiaban.
    fechaInicio: fechaToIso(hoy()),
    objetivo: '',
    semanas: Array.from({ length: SEMANAS_INICIALES }, (_, indice) => nuevaSemana(`semana-inicial-${indice + 1}`)),
  };
}

/**
 * Rutina guardada -> valores del form (para la modificacion). La API devuelve siempre los
 * 6 dias y los 3 bloques de cada semana, que es la forma que espera el form.
 * El form de modificacion se monta recien en el navegador, con la rutina ya cargada, asi
 * que las claves aleatorias no generan diferencias con el HTML del servidor.
 */
export function aFormValues(rutina: RutinaDTO): RutinaFormValues {
  return {
    nombre: rutina.nombre,
    alumnoId: String(rutina.alumnoId),
    fechaInicio: rutina.fechaInicio,
    objetivo: rutina.objetivo ?? '',
    semanas: rutina.semanas.map((semana) => ({
      clave: randomId(),
      dias: semana.dias.map((dia) => ({
        dia: dia.dia,
        notas: dia.notas ?? '',
        bloques: dia.bloques.map((bloque) => ({
          bloque: bloque.bloque,
          ejercicios: bloque.ejercicios.map((ejercicio) => ({
            clave: randomId(),
            ejercicioId: ejercicio.ejercicioId,
            ejercicioNombre: ejercicio.ejercicioNombre,
            series: ejercicio.series ?? '',
            repeticiones: ejercicio.repeticiones,
            carga: ejercicio.carga,
            notas: ejercicio.notas ?? '',
            videoUrl: ejercicio.videoUrl ?? '',
            unidoAlAnterior: ejercicio.unidoAlAnterior,
          })),
        })),
      })),
    })),
  };
}

/** Rutina guardada -> los datos que se exportan (los mismos que se envian al guardar). */
export function rutinaARequest(rutina: RutinaDTO): RutinaRequestDTO {
  const { nombre, alumnoId, objetivo, fechaInicio, semanas } = rutina;
  return { nombre, alumnoId, objetivo, fechaInicio, semanas };
}

export function contarEjerciciosDia(dia: DiaFormValues): number {
  return dia.bloques.reduce((total, bloque) => total + bloque.ejercicios.length, 0);
}

export function contarEjerciciosSemana(semana: SemanaFormValues): number {
  return semana.dias.reduce((total, dia) => total + contarEjerciciosDia(dia), 0);
}

/** Errores de los ejercicios sin elegir, con la ruta del campo como clave (como los de @mantine/form). */
export function validarRutina(values: RutinaFormValues): Record<string, string> {
  const errores: Record<string, string> = {};

  if (!values.nombre.trim()) errores.nombre = REQUERIDO;
  if (!values.alumnoId) errores.alumnoId = REQUERIDO;
  if (!values.fechaInicio) errores.fechaInicio = REQUERIDO;

  values.semanas.forEach((semana, s) =>
    semana.dias.forEach((dia, d) =>
      dia.bloques.forEach((bloque, b) =>
        bloque.ejercicios.forEach((ejercicio, e) => {
          const p = `semanas.${s}.dias.${d}.bloques.${b}.ejercicios.${e}`;
          if (ejercicio.ejercicioId === null) errores[`${p}.ejercicioId`] = 'Elegí un ejercicio';
          // Misma regla que la API (src/lib/rutina.ts), para avisar en el campo antes de guardar.
          const video = ejercicio.videoUrl.trim();
          if (video && !esUrlWeb(video)) errores[`${p}.videoUrl`] = 'Tiene que ser un enlace que empiece con https://';
        }),
      ),
    ),
  );

  return errores;
}

/** Valores del form -> DTO (los '' pasan a null y se descartan las claves). */
export function aRequest(values: RutinaFormValues): RutinaRequestDTO {
  return {
    nombre: values.nombre.trim(),
    alumnoId: Number(values.alumnoId),
    objetivo: values.objetivo.trim() || null,
    fechaInicio: values.fechaInicio as string,
    semanas: values.semanas.map((semana, indice) => ({
      numero: indice + 1,
      dias: semana.dias.map((dia) => ({
        dia: dia.dia,
        notas: dia.notas.trim() || null,
        bloques: dia.bloques.map((bloque) => ({
          bloque: bloque.bloque,
          ejercicios: bloque.ejercicios.map((ejercicio, indice) => ({
            // `validarRutina` ya exige que este elegido.
            ejercicioId: ejercicio.ejercicioId as number,
            ejercicioNombre: ejercicio.ejercicioNombre,
            series: ejercicio.series === '' ? null : Number(ejercicio.series),
            repeticiones: ejercicio.repeticiones.trim(),
            carga: ejercicio.carga.trim(),
            notas: ejercicio.notas.trim() || null,
            videoUrl: ejercicio.videoUrl.trim() || null,
            unidoAlAnterior: indice > 0 && ejercicio.unidoAlAnterior,
          })),
        })),
      })),
    })),
  };
}
