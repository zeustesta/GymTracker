// Configuracion del cache de React Query y helpers de invalidacion.
//
// Invalidar marca las queries como desactualizadas y vuelve a pedir solo las que
// estan en pantalla; las demas se piden cuando algo las monta.

import { QueryClient, type QueryKey } from "@tanstack/react-query";
import { HttpError } from "@/lib/apiFetch";

const MINUTO = 60_000;

export function crearQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Todo cambio pasa por este cliente y la mutacion invalida lo que toca:
        // el staleTime es solo una red de seguridad. "Refrescar" fuerza el pedido.
        staleTime: 10 * MINUTO,
        gcTime: 30 * MINUTO,
        refetchOnWindowFocus: false,
        // Un 4xx (no existe, datos invalidos) no se arregla reintentando.
        retry: (fallos, error) => !(error instanceof HttpError && error.status < 500) && fallos < 2,
      },
    },
  });
}

/**
 * Marca las queries como desactualizadas sin volver a pedir las montadas. Para
 * mutaciones que despues navegan a otra pantalla: pedir de nuevo la pantalla que
 * se abandona es un request tirado (y si se borro la entidad, un 404).
 */
export function marcarDesactualizadas(queryClient: QueryClient, keys: QueryKey[]) {
  for (const queryKey of keys) void queryClient.invalidateQueries({ queryKey, refetchType: "none" });
}
