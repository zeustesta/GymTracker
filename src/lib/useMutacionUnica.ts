'use client';

import { useMutation, type DefaultError, type UseMutationOptions } from "@tanstack/react-query";
import { useRef } from "react";

interface OpcionesMutacionUnica<TData, TError, TVariables, TContext>
  extends UseMutationOptions<TData, TError, TVariables, TContext> {
  /**
   * Despues de un envio exitoso queda bloqueada. Para los formularios que al guardar
   * navegan a la ficha: entre la respuesta y el cambio de pagina el boton se volvia a
   * habilitar, y un segundo clic creaba un duplicado. Usar con
   * `loading={mutation.isPending || mutation.isSuccess}` en el boton.
   */
  unaVez?: boolean;
}

/**
 * `useMutation` que ignora `mutate` mientras hay un envio en curso. El `loading` del
 * boton ya lo deshabilita, pero el estado de la mutacion se actualiza un instante
 * despues del clic, y Enter en un formulario lo envia aunque el boton este
 * deshabilitado. La marca se pone en el mismo clic, sin esperar un render.
 */
export function useMutacionUnica<TData = unknown, TError = DefaultError, TVariables = void, TContext = unknown>(
  { unaVez, ...opciones }: OpcionesMutacionUnica<TData, TError, TVariables, TContext>,
) {
  const enCurso = useRef(false);

  const mutation = useMutation<TData, TError, TVariables, TContext>({
    ...opciones,
    onSettled: (...args) => {
      const [, error] = args;
      if (error || !unaVez) enCurso.current = false;
      return opciones.onSettled?.(...args);
    },
  });

  const mutate: typeof mutation.mutate = (...args) => {
    if (enCurso.current) return;
    enCurso.current = true;
    mutation.mutate(...args);
  };

  return { ...mutation, mutate };
}
