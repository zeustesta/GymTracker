'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { Routes } from "@/config/routes";
import { formatMonto } from "@/lib/formato";
import { queryKeys } from "@/lib/queryKeys";
import { PlanService } from "@/services/PlanService";
import { ActionIcon, Badge, Button, Group, Select, Text, TextInput, Tooltip } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { IconListDetails, IconPencil, IconPlus, IconSearch } from "@tabler/icons-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DataTable } from "mantine-datatable";
import { TableCard, tablaProps } from "@/components/Tables/TableCard";
import Link from "next/link";
import { useState } from "react";

const PAGE_SIZE = 25;

export default function PlanesPage() {
  const [q, setQ] = useState('');
  const [activo, setActivo] = useState<boolean | null>(true);
  const [page, setPage] = useState(1);
  const [qFiltro] = useDebouncedValue(q.trim(), 350);

  const params = {
    page,
    pageSize: PAGE_SIZE,
    q: qFiltro,
    activo,
  };

  const query = useQuery({
    queryKey: queryKeys.planes.list(params),
    queryFn: () => PlanService.GetPage(params),
    placeholderData: keepPreviousData,
  });

  return (
    <BaseLayout
      eyebrow="Gestión"
      title="Planes"
      description="Planes del gimnasio y su precio vigente."
      icon={IconListDetails}
      withBack={false}
      loading={query.isLoading}
      error={query.isError && !query.data ? "No se pudieron cargar los planes." : undefined}
      buttons={
        <Button component={Link} href={Routes.PlanesNuevo} leftSection={<IconPlus size={16} />}>
          Nuevo plan
        </Button>
      }
    >
      <TableCard
        filters={
          <Group align="end">
            <TextInput
              label="Buscar"
              placeholder="Nombre del plan"
              leftSection={<IconSearch size={16} />}
              value={q}
              onChange={(e) => {
                setQ(e.currentTarget.value);
                setPage(1);
              }}
              style={{ flex: 1 }}
            />

            <Select
              label="Activo"
              placeholder="Todos"
              clearable
              data={[
                { value: 'true', label: 'Sí' },
                { value: 'false', label: 'No' },
              ]}
              value={activo === null ? null : String(activo)}
              onChange={(value) => {
                setActivo(value === null ? null : value === 'true');
                setPage(1);
              }}
            />
          </Group>
        }
      >
        <DataTable
          {...tablaProps}
          records={query.data?.Items ?? []}
          columns={[
            {
              accessor: 'acciones',
              title: '',
              width: 60,
              render: (plan) => (
                <Tooltip label="Modificar plan">
                  <ActionIcon
                    component={Link}
                    href={Routes.PlanEditar(plan.id)}
                    variant="subtle"
                    color="gray"
                  >
                    <IconPencil size={16} />
                  </ActionIcon>
                </Tooltip>
              ),
            },
            { accessor: 'nombre', title: 'Nombre', render: (plan) => <Text size="sm" fw={600} c="var(--app-text)">{plan.nombre}</Text> },
            {
              accessor: 'precio',
              title: 'Precio',
              textAlign: 'right',
              render: (plan) => (plan.precio === null ? '—' : <Text size="sm" fw={600} c="var(--app-text)">{formatMonto(plan.precio)}</Text>),
            },
            {
              accessor: 'activo',
              title: 'Estado',
              width: 110,
              render: (plan) => (
                <Badge color={plan.activo ? 'green' : 'gray'} variant="light">
                  {plan.activo ? 'Activo' : 'Inactivo'}
                </Badge>
              ),
            },
          ]}
          totalRecords={query.data?.Total ?? 0}
          recordsPerPage={PAGE_SIZE}
          page={page}
          onPageChange={setPage}
          fetching={query.isFetching}
          noRecordsText="No se encontraron planes"
        />
      </TableCard>
    </BaseLayout>
  );
}
