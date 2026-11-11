'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { TableCard, tablaProps } from "@/components/Tables/TableCard";
import { Routes } from "@/config/routes";
import { queryKeys } from "@/lib/queryKeys";
import { EjercicioService } from "@/services/EjercicioService";
import { EQUIPAMIENTOS, GRUPOS_MUSCULARES, equipamientoLabel, grupoMuscularLabel, type EjercicioRowDTO } from "@/types/Ejercicio";
import { ActionIcon, Badge, Button, Group, Select, Text, TextInput, Tooltip } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { IconBarbell, IconPencil, IconPlus, IconSearch, IconTrash } from "@tabler/icons-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DataTable } from "mantine-datatable";
import Link from "next/link";
import { useState } from "react";
import { EliminarEjercicioModal } from "./_components/EliminarEjercicioModal";

const PAGE_SIZE = 25;

export default function EjerciciosPage() {
  const [q, setQ] = useState('');
  const [grupoMuscular, setGrupoMuscular] = useState<string | null>(null);
  const [equipamiento, setEquipamiento] = useState<string | null>(null);
  const [activo, setActivo] = useState<boolean | null>(true);
  const [page, setPage] = useState(1);
  const [qFiltro] = useDebouncedValue(q.trim(), 350);
  const [eliminando, setEliminando] = useState<EjercicioRowDTO | null>(null);

  const params = {
    page,
    pageSize: PAGE_SIZE,
    q: qFiltro,
    grupoMuscular,
    equipamiento,
    activo,
  };

  const query = useQuery({
    queryKey: queryKeys.ejercicios.list(params),
    queryFn: () => EjercicioService.GetPage(params),
    placeholderData: keepPreviousData,
  });

  return (
    <BaseLayout
      eyebrow="Gestión"
      title="Ejercicios"
      description="Catálogo de ejercicios del gimnasio."
      icon={IconBarbell}
      withBack={false}
      loading={query.isLoading}
      error={query.isError && !query.data ? "No se pudieron cargar los ejercicios." : undefined}
      buttons={
        <Button component={Link} href={Routes.EjerciciosNuevo} leftSection={<IconPlus size={16} />}>
          Nuevo ejercicio
        </Button>
      }
    >
      <EliminarEjercicioModal ejercicio={eliminando} onClose={() => setEliminando(null)} />

      <TableCard
        filters={
          <Group align="end">
            <TextInput
              label="Buscar"
              placeholder="Nombre del ejercicio"
              leftSection={<IconSearch size={16} />}
              value={q}
              onChange={(e) => {
                setQ(e.currentTarget.value);
                setPage(1);
              }}
              style={{ flex: 1, minWidth: 220 }}
            />

            <Select
              label="Grupo muscular"
              placeholder="Todos"
              clearable
              data={GRUPOS_MUSCULARES}
              value={grupoMuscular}
              onChange={(value) => {
                setGrupoMuscular(value);
                setPage(1);
              }}
            />

            <Select
              label="Equipamiento"
              placeholder="Todos"
              clearable
              data={EQUIPAMIENTOS}
              value={equipamiento}
              onChange={(value) => {
                setEquipamiento(value);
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
              w={120}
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
              width: 90,
              render: (ejercicio) => (
                <Group gap={4} wrap="nowrap">
                  <Tooltip label="Modificar ejercicio">
                    <ActionIcon component={Link} href={Routes.EjercicioEditar(ejercicio.id)} variant="subtle" color="gray">
                      <IconPencil size={16} />
                    </ActionIcon>
                  </Tooltip>
                  <Tooltip label="Eliminar ejercicio">
                    <ActionIcon variant="subtle" color="red" onClick={() => setEliminando(ejercicio)}>
                      <IconTrash size={16} />
                    </ActionIcon>
                  </Tooltip>
                </Group>
              ),
            },
            {
              accessor: 'nombre',
              title: 'Nombre',
              render: (ejercicio) => (
                <div style={{ minWidth: 0 }}>
                  <Text size="sm" fw={600} c="var(--app-text)">{ejercicio.nombre}</Text>
                  {ejercicio.descripcion ? (
                    <Text size="xs" c="var(--app-text-muted)" lineClamp={1} maw={480}>{ejercicio.descripcion}</Text>
                  ) : null}
                </div>
              ),
            },
            {
              accessor: 'grupoMuscular',
              title: 'Grupo muscular',
              render: (ejercicio) => <Badge color="blue">{grupoMuscularLabel(ejercicio.grupoMuscular)}</Badge>,
            },
            { accessor: 'equipamiento', title: 'Equipamiento', render: (ejercicio) => equipamientoLabel(ejercicio.equipamiento) },
            {
              accessor: 'activo',
              title: 'Estado',
              width: 110,
              render: (ejercicio) => (
                <Badge color={ejercicio.activo ? 'green' : 'gray'} variant="light">
                  {ejercicio.activo ? 'Activo' : 'Inactivo'}
                </Badge>
              ),
            },
          ]}
          totalRecords={query.data?.Total ?? 0}
          recordsPerPage={PAGE_SIZE}
          page={page}
          onPageChange={setPage}
          fetching={query.isFetching}
          noRecordsText="No se encontraron ejercicios"
        />
      </TableCard>
    </BaseLayout>
  );
}
