import { Stack, Text } from "@mantine/core";
import { ReactNode } from "react";

interface FichaCampoProps {
  label: string;
  /** Valor del campo. Vacio (`null`, `undefined` o '') se muestra como "—". */
  children?: ReactNode;
}

/** Etiqueta y valor de un campo en la ficha de consulta de una entidad. */
export function FichaCampo({ label, children }: FichaCampoProps) {
  const vacio = children === null || children === undefined || children === '';

  return (
    <Stack gap={2}>
      <Text size="sm" c="var(--app-text-muted)">{label}</Text>
      <Text component="div" c="var(--app-text)" style={{ whiteSpace: 'pre-line' }}>
        {vacio ? '—' : children}
      </Text>
    </Stack>
  );
}
