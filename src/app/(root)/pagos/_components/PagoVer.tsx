'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { FichaCampo } from "@/components/Layouts/FichaCampo";
import { Routes } from "@/config/routes";
import { HttpError } from "@/lib/apiFetch";
import { formatFecha, formatMonto } from "@/lib/formato";
import { puedeGestionarPagos } from "@/lib/permisos";
import { queryKeys } from "@/lib/queryKeys";
import { PagoService } from "@/services/PagoService";
import { medioPagoLabel } from "@/types/Pago";
import { Alert, Anchor, Badge, Button, Card, SimpleGrid, Stack, Text } from "@mantine/core";
import { IconBan, IconCash, IconPencil } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { AnularPagoModal } from "./AnularPagoModal";

export function PagoVer({ id }: { id: number }) {
  const { data: session } = useSession();
  const gestiona = puedeGestionarPagos(session?.user?.rol);
  const [anulando, setAnulando] = useState(false);

  const query = useQuery({
    queryKey: queryKeys.pagos.detail(id),
    queryFn: () => PagoService.GetById(id),
  });

  if (!query.data) {
    const noExiste = query.error instanceof HttpError && query.error.status === 404;
    return (
      <BaseLayout
        title="Pago"
        icon={IconCash}
        loading={query.isLoading}
        error={query.isError ? (noExiste ? "El pago no existe." : "No se pudo cargar el pago.") : undefined}
      />
    );
  }

  const pago = query.data;

  return (
    <BaseLayout
      title={`Pago del ${formatFecha(pago.fechaPago)}`}
      icon={IconCash}
      buttons={
        gestiona ? (
          <>
            {pago.esUltimo ? (
              <Button variant="light" color="red" leftSection={<IconBan size={16} />} onClick={() => setAnulando(true)}>
                Anular
              </Button>
            ) : null}
            {!pago.anulado ? (
              <Button component={Link} href={Routes.PagoEditar(pago.id)} leftSection={<IconPencil size={16} />}>
                Modificar
              </Button>
            ) : null}
          </>
        ) : undefined
      }
    >
      <AnularPagoModal pago={anulando ? pago : null} onClose={() => setAnulando(false)} />

      <Card>
        <Stack>
          {pago.anulado ? (
            <Alert color="red" variant="light" icon={<IconBan size={18} />} title="Pago anulado">
              <Text size="sm">
                {pago.anuladoEn ? `El ${new Date(pago.anuladoEn).toLocaleDateString('es-AR')}` : 'Anulado'}
                {pago.anuladoPor ? ` por ${pago.anuladoPor}` : ''}. Motivo: {pago.motivoAnulacion ?? '—'}
              </Text>
            </Alert>
          ) : null}

          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <FichaCampo label="Alumno">
              <Anchor component={Link} href={Routes.AlumnoVer(pago.alumnoId)}>
                {pago.alumnoApellido}, {pago.alumnoNombre}
              </Anchor>
              <Text size="sm" c="var(--app-text-muted)">{pago.alumnoDocumento}</Text>
            </FichaCampo>
            <FichaCampo label="Estado">
              <Badge color={pago.anulado ? 'red' : 'green'}>{pago.anulado ? 'Anulado' : 'Vigente'}</Badge>
            </FichaCampo>
            <FichaCampo label="Fecha de pago">{formatFecha(pago.fechaPago)}</FichaCampo>
            <FichaCampo label="Plan">{pago.planNombre}</FichaCampo>
            <FichaCampo label="Monto">{formatMonto(pago.monto)}</FichaCampo>
            <FichaCampo label="Medio de pago">{medioPagoLabel(pago.medio)}</FichaCampo>
            <FichaCampo label="Período desde">{formatFecha(pago.periodoDesde)}</FichaCampo>
            <FichaCampo label="Vencimiento">{formatFecha(pago.periodoHasta)}</FichaCampo>
          </SimpleGrid>
        </Stack>
      </Card>
    </BaseLayout>
  );
}
