'use client';

import { notifyError, notifySuccess } from "@/lib/notify";
import { queryKeys } from "@/lib/queryKeys";
import { EjercicioService } from "@/services/EjercicioService";
import type { EjercicioRowDTO } from "@/types/Ejercicio";
import { Button, Group, Modal, Stack, Text } from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { useMutacionUnica } from "@/lib/useMutacionUnica";

interface EliminarEjercicioModalProps {
  /** `null` = cerrado. */
  ejercicio: EjercicioRowDTO | null;
  onClose: () => void;
  /** Despues de borrarlo (ej. volver al listado desde la ficha). */
  onEliminado?: () => void;
}

/** Confirmacion del borrado. */
export function EliminarEjercicioModal({ ejercicio, onClose, onEliminado }: EliminarEjercicioModalProps) {
  const queryClient = useQueryClient();

  const mutation = useMutacionUnica({
    mutationFn: (id: number) => EjercicioService.Delete(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.ejercicios.detail(id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.ejercicios.all() });
      notifySuccess('Ejercicio eliminado.');
      onClose();
      onEliminado?.();
    },
    // Si esta en uso, la API responde 409 con el mensaje que sugiere desactivarlo.
    onError: (err) => notifyError(err),
  });

  return (
    <Modal opened={ejercicio !== null} onClose={onClose} title="Eliminar ejercicio" centered>
      {ejercicio ? (
        <Stack>
          <Text size="sm">
            ¿Eliminar el ejercicio <b>{ejercicio.nombre}</b>? No se puede deshacer. Si solo querés que deje de
            aparecer, podés desactivarlo.
          </Text>

          <Group justify="flex-end">
            <Button variant="default" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              color="red"
              leftSection={<IconTrash size={16} />}
              loading={mutation.isPending}
              onClick={() => mutation.mutate(ejercicio.id)}
            >
              Eliminar
            </Button>
          </Group>
        </Stack>
      ) : null}
    </Modal>
  );
}
