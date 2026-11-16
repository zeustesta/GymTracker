'use client';

import { formatFecha, formatMonto } from "@/lib/formato";
import { notifyError, notifySuccess } from "@/lib/notify";
import { queryKeys } from "@/lib/queryKeys";
import { REQUERIDO } from "@/lib/validationMessages";
import { PagoService } from "@/services/PagoService";
import type { PagoRowDTO } from "@/types/Pago";
import { Alert, Button, Group, Modal, Stack, Text, Textarea } from "@mantine/core";
import { IconAlertTriangle, IconBan } from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { useMutacionUnica } from "@/lib/useMutacionUnica";
import { useState } from "react";

/** Confirmacion de la anulacion, con motivo obligatorio. `pago` en null = cerrado. */
export function AnularPagoModal({ pago, onClose }: { pago: PagoRowDTO | null; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState<string | null>(null);

  const cerrar = () => {
    setMotivo('');
    setError(null);
    onClose();
  };

  const mutation = useMutacionUnica({
    mutationFn: (datos: { id: number; motivo: string }) => PagoService.Anular(datos.id, { motivo: datos.motivo }),
    onSuccess: () => {
      // Se queda en la ficha: se vuelven a pedir el pago, los pagos, vencimientos y totales del inicio.
      void queryClient.invalidateQueries({ queryKey: queryKeys.pagos.all() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.vencimientos.all() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.alumnos.all() });
      notifySuccess('Pago anulado.');
      cerrar();
    },
    onError: (err) => notifyError(err),
  });

  const confirmar = () => {
    if (!pago) return;
    const texto = motivo.trim();
    if (!texto) {
      setError(REQUERIDO);
      return;
    }
    mutation.mutate({ id: pago.id, motivo: texto });
  };

  return (
    <Modal opened={pago !== null} onClose={cerrar} title="Anular pago" centered>
      {pago ? (
        <Stack>
          <Text size="sm">
            Pago de <b>{pago.alumnoApellido}, {pago.alumnoNombre}</b> del {formatFecha(pago.fechaPago)} por{' '}
            <b>{formatMonto(pago.monto)}</b> (vence el {formatFecha(pago.periodoHasta)}).
          </Text>

          <Alert color="yellow" variant="light" icon={<IconAlertTriangle size={18} />}>
            El pago no se borra: queda marcado como anulado. Deja de sumar en los ingresos y el alumno vuelve al
            estado de su pago anterior. No se puede deshacer.
          </Alert>

          <Textarea
            label="Motivo"
            placeholder="Por ejemplo: se cargó dos veces"
            withAsterisk
            autosize
            minRows={2}
            maxLength={500}
            data-autofocus
            value={motivo}
            error={error}
            onChange={(e) => {
              setMotivo(e.currentTarget.value);
              setError(null);
            }}
          />

          <Group justify="flex-end">
            <Button variant="default" onClick={cerrar}>
              Cancelar
            </Button>
            <Button color="red" leftSection={<IconBan size={16} />} loading={mutation.isPending} onClick={confirmar}>
              Anular pago
            </Button>
          </Group>
        </Stack>
      ) : null}
    </Modal>
  );
}
