'use client';

import { DIAS_SEMANA, type DiaSemana } from "@/types/Rutina";
import { Box } from "@mantine/core";
import classes from "./DiasSolapas.module.css";

/** `classNames` para las `Tabs` de dias, en el editor y en la ficha. */
export const solapasDiasClassNames = { list: classes.lista, tab: classes.solapa, tabSection: classes.solapaSeccion };

/** Nombre completo del dia; en el telefono, abreviado a 3 letras para que las solapas entren en una fila. */
export function NombreDia({ dia }: { dia: DiaSemana }) {
  const label = DIAS_SEMANA.find((d) => d.value === dia)?.label ?? dia;
  return (
    <>
      <Box component="span" visibleFrom="sm">{label}</Box>
      <Box component="span" hiddenFrom="sm">{label.slice(0, 3)}</Box>
    </>
  );
}
