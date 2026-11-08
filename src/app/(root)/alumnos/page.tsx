'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { PlanSelect } from "@/components/Selects/PlanSelect";
import { Routes } from "@/config/routes";
import { queryKeys } from "@/lib/queryKeys";
import { AlumnoService } from "@/services/AlumnoService";
import { ActionIcon, Badge, Button, Card, Group, Select, TextInput, Tooltip } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { IconEye, IconPlus, IconSearch, IconUsers } from "@tabler/icons-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DataTable } from "mantine-datatable";
import Link from "next/link";
import { useState } from "react";

const PAGE_SIZE = 25;

export default function AlumnosPage() {
  const [q, setQ] = useState('');
  const [activo, setActivo] = useState<boolean | null>(null);
  const [planId, setPlanId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [qFiltro] = useDebouncedValue(q.trim(), 350);

  const params = {
    page,
    pageSize: PAGE_SIZE,
    q: qFiltro,
    activo,
    planId,
  };

  const query = useQuery({
    queryKey: queryKeys.alumnos.list(params),
    queryFn: () => AlumnoService.GetPage(params),
    placeholderData: keepPreviousData,
  });

  return (
    <BaseLayout
      title="Alumnos"
      icon={IconUsers}
      loading={query.isLoading}
      error={query.isError && !query.data ? "No se pudieron cargar los alumnos." : undefined}
      buttons={
        <Button component={Link} href={Routes.AlumnosNuevo} leftSection={<IconPlus size={16} />}>
          Nuevo
        </Button>
      }
    >
      <Card withBorder>
        <Group align="end">
          <TextInput
            label="Buscar"
            placeholder="Nombre, apellido o documento"
            leftSection={<IconSearch size={16} />}
            value={q}
            onChange={(e) => {
              setQ(e.currentTarget.value);
              setPage(1);
            }}
            style={{ flex: 1 }}
          />

          <PlanSelect
            label="Plan"
            placeholder="Todos"
            clearable
            value={planId}
            onChange={(value) => {
              setPlanId(value);
              setPage(1);
            }}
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
      </Card>

      <Card withBorder>
        <DataTable
          withTableBorder={false}
          minHeight={150}
          records={query.data?.Items ?? []}
          columns={[
            { accessor: 'acciones',
              title: '',
              width: 60,
              render: (alumno) => (
                <Tooltip label="Ver alumno">
                  <ActionIcon
                    component={Link}
                    href={Routes.AlumnoVer(alumno.id)}
                    variant="subtle"
                    color="grey"
                  >
                    <IconEye size={16} />
                  </ActionIcon>
                </Tooltip>
              ),
            },
            { accessor: 'nombre', title: 'Nombre' },
            { accessor: 'apellido', title: 'Apellido' },
            { accessor: 'nroDocumento', title: 'Documento' },
            { accessor: 'planNombre', title: 'Plan', render: (alumno) => alumno.planNombre ?? '—' },
            { accessor: 'telefono', title: 'Teléfono' },
            { accessor: 'email', title: 'Email' },
            {
              accessor: 'activo',
              title: 'Estado',
              width: 110,
              render: (alumno) => (
                <Badge color={alumno.activo ? 'green' : 'gray'} variant="light">
                  {alumno.activo ? 'Activo' : 'Inactivo'}
                </Badge>
              ),
            },
          ]}
          totalRecords={query.data?.Total ?? 0}
          recordsPerPage={PAGE_SIZE}
          page={page}
          onPageChange={setPage}
          fetching={query.isFetching}
          noRecordsText="No se encontraron alumnos"
        />
      </Card>
    </BaseLayout>
  );
}
