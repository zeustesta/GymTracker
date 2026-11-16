'use client';

import { ATRAS, navegacionRepetida } from "@/lib/navegacionUnica";
import { useRouter } from "next/navigation";

/**
 * `router.push` y `router.back` para botones, sin repetir por un doble clic. Con `back`
 * es mas que un pedido de mas: dos clics volvian dos paginas atras.
 * Las redirecciones despues de guardar (`router.replace`) no lo necesitan: no las
 * dispara un clic.
 */
export function useNavegacion() {
  const router = useRouter();
  return {
    push: (href: string) => {
      if (!navegacionRepetida(href)) router.push(href);
    },
    back: () => {
      if (!navegacionRepetida(ATRAS)) router.back();
    },
  };
}
