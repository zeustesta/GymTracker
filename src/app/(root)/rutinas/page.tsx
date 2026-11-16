'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { AlumnoSelect } from "@/components/Selects/AlumnoSelect";
import { AccionVer } from "@/components/Tables/AccionVer";
import { PersonaCell } from "@/components/Tables/PersonaCell";
import { TableCard, tablaProps } from "@/components/Tables/TableCard";
import { Routes } from "@/config/routes";
import { formatFecha } from "@/lib/formato";
import { queryKeys } from "@/lib/queryKeys";
import { RutinaService } from "@/services/RutinaService";
import { Button, Group, Text, TextInput } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { IconClipboardList, IconPlus, IconSearch } from "@tabler/icons-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DataTable } from "mantine-datatable";
import Link from "@/components/Navegacion/Link";
import { useState } from "react";

const PAGE_SIZE = 25;

export default function RutinasPage() {
  const [q, setQ] = useState('');
  const [alumnoId, setAlumnoId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [qFiltro] = useDebouncedValue(q.trim(), 350);

  const params = {
    page,
    pageSize: PAGE_SIZE,
    q: qFiltro,
    alumnoId,
  };

  const query = useQuery({
    queryKey: queryKeys.rutinas.list(params),
    queryFn: () => RutinaService.GetPage(params),
    placeholderData: keepPreviousData,
  });

  return (
    <BaseLayout
      eyebrow="Gestión"
      title="Rutinas"
      description="Planes de entrenamiento de cada alumno."
      icon={IconClipboardList}
      withBack={false}
      error={query.isError && !query.data ? "No se pudieron cargar las rutinas." : undefined}
      buttons={
        <Button component={Link} href={Routes.RutinasNueva} leftSection={<IconPlus size={16} />}>
          Nueva rutina
        </Button>
      }
    >
      <TableCard loading={query.isLoading} columnas={5}
        filters={
          <Group align="end">
            <TextInput
              label="Nombre de la rutina"
              placeholder="Buscar por nombre"
              leftSection={<IconSearch size={16} />}
              value={q}
              onChange={(e) => {
                setQ(e.currentTarget.value);
                setPage(1);
              }}
              style={{ flex: 1, minWidth: 220 }}
            />

            <AlumnoSelect
              label="Alumno"
              placeholder="Todos"
              clearable
              value={alumnoId}
              onChange={(value) => {
                setAlumnoId(value);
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
              render: (rutina) => <AccionVer href={Routes.RutinaVer(rutina.id)} label="Ver rutina" />,
            },
            {
              accessor: 'nombre',
              title: 'Rutina',
              render: (rutina) => <Text size="sm" fw={600} c="var(--app-text)">{rutina.nombre}</Text>,
            },
            {
              accessor: 'alumno',
              title: 'Alumno',
              render: (rutina) => (
                <PersonaCell nombre={rutina.alumnoNombre} apellido={rutina.alumnoApellido} detalle={rutina.alumnoDocumento} />
              ),
            },
            { accessor: 'fechaInicio', title: 'Inicio', render: (rutina) => formatFecha(rutina.fechaInicio) },
            { accessor: 'cantidadSemanas', title: 'Semanas', textAlign: 'right', width: 110 },
          ]}
          totalRecords={query.data?.Total ?? 0}
          recordsPerPage={PAGE_SIZE}
          page={page}
          onPageChange={setPage}
          fetching={query.isFetching}
          noRecordsText="No se encontraron rutinas"
        />
      </TableCard>
    </BaseLayout>
  );
}
