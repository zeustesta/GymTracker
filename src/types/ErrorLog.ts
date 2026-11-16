export const ORIGENES_ERROR = [
  { value: "API", label: "API" },
  { value: "NAVEGADOR", label: "Navegador" },
] as const;

export type OrigenError = (typeof ORIGENES_ERROR)[number]["value"];

export const origenErrorLabel = (origen: OrigenError) => ORIGENES_ERROR.find((o) => o.value === origen)?.label ?? origen;

export interface ErrorLogDTO {
  id: number;
  /** ISO con hora. */
  fecha: string;
  origen: OrigenError;
  metodo: string | null;
  ruta: string | null;
  status: number | null;
  mensaje: string;
  stack: string | null;
  usuarioEmail: string | null;
  navegador: string | null;
  resuelto: boolean;
  /** ISO con hora. */
  resueltoEn: string | null;
}

export interface ErrorLogsFiltro {
  page: number;
  pageSize: number;
  /** Texto en el mensaje o la ruta. */
  q?: string;
  origen?: OrigenError | null;
  /** `true` resueltos, `false` pendientes, `null` todos. */
  resuelto?: boolean | null;
}

/** Lo que manda el navegador al reportar un error. */
export interface ErrorNavegadorDTO {
  mensaje: string;
  stack?: string | null;
  /** URL de la pagina donde ocurrio. */
  ruta?: string | null;
}
