'use client';

import { ActionIcon, Tooltip } from "@mantine/core";
import { IconArrowBack } from "@tabler/icons-react";
import { useNavegacion } from "@/lib/useNavegacion";

export function ButtonVolver() {
  const label = "Volver";
  // Con doble clic, volver iba dos paginas atras: useNavegacion lo evita.
  const navegacion = useNavegacion();

  return (
    <Tooltip label={label}>
      <ActionIcon
        aria-label={label}
        variant="default"
        size="lg"
        onClick={navegacion.back}
      >
        <IconArrowBack size={20} />
      </ActionIcon>
    </Tooltip>
  )
}