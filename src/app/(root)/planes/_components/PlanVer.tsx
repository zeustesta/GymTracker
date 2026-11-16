'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { FichaSkeleton } from "@/components/Layouts/Skeletons";
import { FichaCampo } from "@/components/Layouts/FichaCampo";
import { Routes } from "@/config/routes";
import { HttpError } from "@/lib/apiFetch";
import { formatMonto } from "@/lib/formato";
import { buscarEnListas } from "@/lib/queryCache";
import { queryKeys } from "@/lib/queryKeys";
import type { PlanRowDTO } from "@/types/Plan";
import { PlanService } from "@/services/PlanService";
import { Badge, Button, Card, SimpleGrid } from "@mantine/core";
import { IconListDetails, IconPencil } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "@/components/Navegacion/Link";

export function PlanVer({ id }: { id: number }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.planes.detail(id),
    queryFn: () => PlanService.GetById(id),
    // Se muestra enseguida lo que trajo la grilla; la ficha se actualiza cuando llega.
    placeholderData: () => buscarEnListas<PlanRowDTO>(queryClient, queryKeys.planes.all(), id),
  });

  if (!query.data) {
    const noExiste = query.error instanceof HttpError && query.error.status === 404;
    return (
      <BaseLayout
        title="Plan"
        icon={IconListDetails}
        loading={query.isLoading}
        skeleton={<FichaSkeleton campos={3} columnas={3} />}
        skeletonTitle
        error={query.isError ? (noExiste ? "El plan no existe." : "No se pudo cargar el plan.") : undefined}
      />
    );
  }

  const plan = query.data;

  return (
    <BaseLayout
      title={plan.nombre}
      icon={IconListDetails}
      buttons={
        <Button component={Link} href={Routes.PlanEditar(plan.id)} leftSection={<IconPencil size={16} />}>
          Modificar
        </Button>
      }
    >
      <Card>
        <SimpleGrid cols={{ base: 1, sm: 3 }}>
          <FichaCampo label="Nombre">{plan.nombre}</FichaCampo>
          <FichaCampo label="Precio vigente">{plan.precio === null ? null : formatMonto(plan.precio)}</FichaCampo>
          <FichaCampo label="Estado">
            <Badge color={plan.activo ? 'green' : 'gray'}>
              {plan.activo ? 'Activo' : 'Inactivo'}
            </Badge>
          </FichaCampo>
        </SimpleGrid>
      </Card>
    </BaseLayout>
  );
}
