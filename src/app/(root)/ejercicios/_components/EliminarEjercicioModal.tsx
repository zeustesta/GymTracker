'use client';

import { notifyError, notifySuccess } from "@/lib/notify";
import { queryKeys } from "@/lib/queryKeys";
import { EjercicioService } from "@/services/EjercicioService";
import type { EjercicioRowDTO } from "@/types/Ejercicio";
import { Button, Group, Modal, Stack, Text } from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/** Confirmacion del borrado. `ejercicio` en null = cerrado. */
export function EliminarEjercicioModal({ ejercicio, onClose }: { ejercicio: EjercicioRowDTO | null; onClose: () => void }) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (id: number) => EjercicioService.Delete(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.ejercicios.detail(id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.ejercicios.all() });
      notifySuccess('Ejercicio eliminado.');
      onClose();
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
