'use client';

import type { RutinaRequestDTO } from "@/types/Rutina";
import { Button, Code, Group, Modal, ScrollAreaAutosize, Stack, Text } from "@mantine/core";

/** BOCETO: todavia no genera un archivo; muestra el DTO que se exportaria. `rutina` en null = cerrado. */
export function ExportarRutinaModal({ rutina, onClose }: { rutina: RutinaRequestDTO | null; onClose: () => void }) {
  return (
    <Modal opened={rutina !== null} onClose={onClose} title="Exportar rutina" size="lg" centered>
      <Stack>
        <Text size="sm" c="var(--app-text-muted)">
          Todavía no se genera el archivo. Estos son los datos que se exportarían:
        </Text>
        <ScrollAreaAutosize mah={420}>
          <Code block>{JSON.stringify(rutina, null, 2)}</Code>
        </ScrollAreaAutosize>
        <Group justify="flex-end">
          <Button variant="default" onClick={onClose}>Cerrar</Button>
        </Group>
      </Stack>
    </Modal>
  );
}
