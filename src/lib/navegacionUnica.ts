// Evita pedir dos veces la misma pagina por un doble clic.
//
// Las paginas son dinamicas (el layout lee la sesion) y Next no las guarda en el
// navegador: cada navegacion pide la pagina al servidor, aunque sea la misma en la que
// ya se esta o una a la que ya se esta yendo. Lo usan el `Link` de la app
// (src/components/Navegacion/Link.tsx) y `useNavegacion`.

/** Clave para "volver a la pagina anterior" (no tiene URL de destino). */
export const ATRAS = "<atras>";

/** Una navegacion que no termina (ej. sin red) deja de bloquear pasado este plazo. */
const VENCE_MS = 10_000;

let pendiente: { destino: string; desde: string; en: number } | null = null;

/** Ruta y query de un href, para comparar sin importar si es relativo o absoluto. */
function normalizar(href: string): string {
  if (href === ATRAS) return href;
  const url = new URL(href, window.location.href);
  return url.pathname + url.search;
}

/**
 * `true` si hay que ignorar la navegacion a `destino`: es la pagina actual, o ya se esta
 * navegando hacia ahi desde esta misma pagina. Si no, la registra como pendiente.
 */
export function navegacionRepetida(destino: string): boolean {
  const actual = window.location.pathname + window.location.search;
  const normalizado = normalizar(destino);
  if (normalizado === actual) return true;

  const ahora = Date.now();
  if (pendiente && pendiente.destino === normalizado && pendiente.desde === actual && ahora - pendiente.en < VENCE_MS) {
    return true;
  }
  pendiente = { destino: normalizado, desde: actual, en: ahora };
  return false;
}
