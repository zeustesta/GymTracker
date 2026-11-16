'use client';

import { navegacionRepetida } from "@/lib/navegacionUnica";
import NextLink from "next/link";
import type { ComponentProps, MouseEvent } from "react";

/**
 * `next/link` que ignora el clic si lleva a la pagina actual o a una a la que ya se esta
 * navegando (doble clic): asi no se pide la pagina dos veces al servidor. Usar este en
 * lugar de `next/link` en toda la app, tambien con `component={Link}` de Mantine.
 */
export default function Link({ onClick, ...props }: ComponentProps<typeof NextLink>) {
  const alHacerClic = (evento: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(evento);
    if (evento.defaultPrevented) return;
    // Abrir en otra pestaña o ventana lo resuelve el navegador: no se toca.
    const nuevaPestana = evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey || props.target === '_blank';
    if (nuevaPestana || typeof props.href !== 'string') return;
    // next/link no navega si el evento ya fue cancelado.
    if (navegacionRepetida(props.href)) evento.preventDefault();
  };

  return <NextLink {...props} onClick={alHacerClic} />;
}
