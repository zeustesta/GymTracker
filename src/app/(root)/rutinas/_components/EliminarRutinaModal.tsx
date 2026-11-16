'use client';

import { notifyError, notifySuccess } from "@/lib/notify";
import { queryKeys } from "@/lib/queryKeys";
import { RutinaService } from "@/services/RutinaService";
import type { RutinaRowDTO } from "@/types/Rutina";
import { Button, Group, Modal, Stack, Text } from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { useMutacionUnica } from "@/lib/useMutacionUnica";

interface EliminarRutinaModalProps {
  /** `null` = cerrado. */
  rutina: RutinaRowDTO | null;
  onClose: () => void;
  /** Despues de borrarla (ej. volver al listado desde la ficha). */
  onEliminado?: () => void;
}

/** Confirmacion del borrado. Se borran tambien sus semanas, dias y ejercicios. */
export function EliminarRutinaModal({ rutina, onClose, onEliminado }: EliminarRutinaModalProps) {
  const queryClient = useQueryClient();

  const mutation = useMutacionUnica({
    mutationFn: (id: number) => RutinaService.Delete(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.rutinas.detail(id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.rutinas.all() });
      notifySuccess('Rutina eliminada.');
      onClose();
      onEliminado?.();
    },
    onError: (err) => notifyError(err),
  });

  return (
    <Modal opened={rutina !== null} onClose={onClose} title="Eliminar rutina" centered>
      {rutina ? (
        <Stack>
          <Text size="sm">
            ¿Eliminar la rutina <b>{rutina.nombre}</b> de {rutina.alumnoNombre} {rutina.alumnoApellido}? Se borran todas
            sus semanas y ejercicios. No se puede deshacer.
          </Text>

          <Group justify="flex-end">
            <Button variant="default" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              color="red"
              leftSection={<IconTrash size={16} />}
              loading={mutation.isPending}
              onClick={() => mutation.mutate(rutina.id)}
            >
              Eliminar
            </Button>
          </Group>
        </Stack>
      ) : null}
    </Modal>
  );
}
