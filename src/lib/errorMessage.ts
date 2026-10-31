/** Texto para mostrarle al usuario a partir de cualquier error. */
export function parseErrorMessage(error: unknown, fallback = "Ocurrió un error inesperado."): string {
  if (error instanceof Error) return error.message?.trim() || fallback;
  if (typeof error === "string") return error.trim() || fallback;
  return fallback;
}
