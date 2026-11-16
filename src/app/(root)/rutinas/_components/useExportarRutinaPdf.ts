'use client';

import { notifyError } from "@/lib/notify";
import { useState } from "react";
import type { RutinaPdfDatos } from "./RutinaPdf";

/** Descarga el PDF de la rutina. La libreria de PDF se carga recien la primera vez que se exporta. */
export function useExportarRutinaPdf() {
  const [exportando, setExportando] = useState(false);

  const exportar = async (rutina: RutinaPdfDatos) => {
    setExportando(true);
    try {
      const { descargarRutinaPdf } = await import("./RutinaPdf");
      await descargarRutinaPdf(rutina);
    } catch (error) {
      console.error(error);
      notifyError(new Error('No se pudo generar el PDF de la rutina.'));
    } finally {
      setExportando(false);
    }
  };

  return { exportar, exportando };
}
