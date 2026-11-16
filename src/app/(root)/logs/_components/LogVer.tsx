'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { FichaCampo } from "@/components/Layouts/FichaCampo";
import { FichaSkeleton } from "@/components/Layouts/Skeletons";
import { HttpError } from "@/lib/apiFetch";
import { formatFechaHora } from "@/lib/formato";
import { notifyError, notifySuccess } from "@/lib/notify";
import { buscarEnListas } from "@/lib/queryCache";
import { queryKeys } from "@/lib/queryKeys";
import { ErrorLogService } from "@/services/ErrorLogService";
import { origenErrorLabel, type ErrorLogDTO } from "@/types/ErrorLog";
import { Badge, Button, Card, Code, ScrollAreaAutosize, SimpleGrid, Stack, Text } from "@mantine/core";
import { IconArrowBackUp, IconBug, IconCheck } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMutacionUnica } from "@/lib/useMutacionUnica";

export function LogVer({ id }: { id: number }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.logs.detail(id),
    queryFn: () => ErrorLogService.GetById(id),
    // La grilla trae el registro completo: la ficha se muestra al instante.
    placeholderData: () => buscarEnListas<ErrorLogDTO>(queryClient, queryKeys.logs.all(), id),
  });

  const mutation = useMutacionUnica({
    mutationFn: (resuelto: boolean) => ErrorLogService.CambiarEstado(id, resuelto),
    onSuccess: (log) => {
      queryClient.setQueryData(queryKeys.logs.detail(id), log);
      void queryClient.invalidateQueries({ queryKey: queryKeys.logs.all(), refetchType: 'none' });
      notifySuccess(log.resuelto ? 'Marcado como resuelto.' : 'Vuelto a pendiente.');
    },
    onError: (error) => notifyError(error),
  });

  if (!query.data) {
    const noExiste = query.error instanceof HttpError && query.error.status === 404;
    return (
      <BaseLayout
        title="Error"
        icon={IconBug}
        loading={query.isLoading}
        skeleton={<FichaSkeleton campos={6} textoLargo />}
        skeletonTitle
        error={query.isError ? (noExiste ? "El error no existe." : "No se pudo cargar el error.") : undefined}
      />
    );
  }

  const log = query.data;

  return (
    <BaseLayout
      title={`Error #${log.id}`}
      icon={IconBug}
      buttons={
        log.resuelto ? (
          <Button variant="default" leftSection={<IconArrowBackUp size={16} />} loading={mutation.isPending} onClick={() => mutation.mutate(false)}>
            Volver a pendiente
          </Button>
        ) : (
          <Button color="green" leftSection={<IconCheck size={16} />} loading={mutation.isPending} onClick={() => mutation.mutate(true)}>
            Marcar resuelto
          </Button>
        )
      }
    >
      <Card>
        <Stack>
          <SimpleGrid cols={{ base: 1, sm: 3 }}>
            <FichaCampo label="Fecha">{formatFechaHora(log.fecha)}</FichaCampo>
            <FichaCampo label="Origen">
              <Badge color={log.origen === 'API' ? 'red' : 'orange'} variant="light">{origenErrorLabel(log.origen)}</Badge>
            </FichaCampo>
            <FichaCampo label="Estado">
              <Badge color={log.resuelto ? 'green' : 'yellow'} variant="light">{log.resuelto ? 'Resuelto' : 'Pendiente'}</Badge>
              {log.resueltoEn ? <Text size="sm" c="var(--app-text-muted)">{formatFechaHora(log.resueltoEn)}</Text> : null}
            </FichaCampo>
            <FichaCampo label={log.origen === 'API' ? 'Petición' : 'Página'}>
              <Text component="span" style={{ wordBreak: 'break-all' }}>
                {log.metodo ? `${log.metodo} ` : ''}{log.ruta}
              </Text>
            </FichaCampo>
            <FichaCampo label="Status">{log.status}</FichaCampo>
            <FichaCampo label="Usuario">{log.usuarioEmail}</FichaCampo>
          </SimpleGrid>

          <FichaCampo label="Mensaje">
            <Text component="span" style={{ wordBreak: 'break-word' }}>{log.mensaje}</Text>
          </FichaCampo>

          <FichaCampo label="Stack">
            {log.stack ? (
              <ScrollAreaAutosize mah={420}>
                <Code block style={{ whiteSpace: 'pre' }}>{log.stack}</Code>
              </ScrollAreaAutosize>
            ) : null}
          </FichaCampo>

          <FichaCampo label="Navegador">
            <Text component="span" size="sm" c="var(--app-text-muted)">{log.navegador}</Text>
          </FichaCampo>
        </Stack>
      </Card>
    </BaseLayout>
  );
}
