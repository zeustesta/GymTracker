'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { AccionVer } from "@/components/Tables/AccionVer";
import { TableCard, tablaProps } from "@/components/Tables/TableCard";
import { Routes } from "@/config/routes";
import { formatFechaHora } from "@/lib/formato";
import { queryKeys } from "@/lib/queryKeys";
import { ErrorLogService } from "@/services/ErrorLogService";
import { ORIGENES_ERROR, origenErrorLabel, type OrigenError } from "@/types/ErrorLog";
import { Badge, Button, Group, Select, Text, TextInput } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { IconBug, IconRefresh, IconSearch } from "@tabler/icons-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DataTable } from "mantine-datatable";
import { useState } from "react";

const PAGE_SIZE = 25;

export default function LogsPage() {
  const [q, setQ] = useState('');
  const [origen, setOrigen] = useState<OrigenError | null>(null);
  // Arranca en los pendientes: es lo que hay que revisar.
  const [resuelto, setResuelto] = useState<boolean | null>(false);
  const [page, setPage] = useState(1);
  const [qFiltro] = useDebouncedValue(q.trim(), 350);

  const params = { page, pageSize: PAGE_SIZE, q: qFiltro, origen, resuelto };

  const query = useQuery({
    queryKey: queryKeys.logs.list(params),
    queryFn: () => ErrorLogService.GetPage(params),
    placeholderData: keepPreviousData,
  });

  return (
    <BaseLayout
      eyebrow="Sistema"
      title="Logs de errores"
      description="Errores inesperados de la API y del navegador, para revisar y corregir."
      icon={IconBug}
      withBack={false}
      error={query.isError && !query.data ? "No se pudieron cargar los errores." : undefined}
      buttons={
        // Los errores llegan solos: no hay mutacion que invalide la lista.
        <Button variant="default" leftSection={<IconRefresh size={16} />} loading={query.isFetching} onClick={() => query.refetch()}>
          Refrescar
        </Button>
      }
    >
      <TableCard
        loading={query.isLoading}
        columnas={5}
        filters={
          <Group align="end">
            <TextInput
              label="Buscar"
              placeholder="Mensaje o ruta"
              leftSection={<IconSearch size={16} />}
              value={q}
              onChange={(e) => {
                setQ(e.currentTarget.value);
                setPage(1);
              }}
              style={{ flex: 1 }}
            />
            <Select
              label="Origen"
              placeholder="Todos"
              clearable
              data={ORIGENES_ERROR}
              value={origen}
              onChange={(value) => {
                setOrigen(value as OrigenError | null);
                setPage(1);
              }}
            />
            <Select
              label="Estado"
              placeholder="Todos"
              clearable
              data={[
                { value: 'false', label: 'Pendientes' },
                { value: 'true', label: 'Resueltos' },
              ]}
              value={resuelto === null ? null : String(resuelto)}
              onChange={(value) => {
                setResuelto(value === null ? null : value === 'true');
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
              render: (log) => <AccionVer href={Routes.LogVer(log.id)} label="Ver error" />,
            },
            { accessor: 'fecha', title: 'Fecha', width: 180, render: (log) => formatFechaHora(log.fecha) },
            {
              accessor: 'origen',
              title: 'Origen',
              width: 120,
              render: (log) => (
                <Badge color={log.origen === 'API' ? 'red' : 'orange'} variant="light">
                  {origenErrorLabel(log.origen)}
                </Badge>
              ),
            },
            {
              accessor: 'mensaje',
              title: 'Error',
              render: (log) => (
                <div style={{ minWidth: 0 }}>
                  <Text size="sm" fw={600} c="var(--app-text)" lineClamp={2}>{log.mensaje}</Text>
                  {log.ruta ? (
                    <Text size="xs" c="var(--app-text-muted)" truncate maw={520}>
                      {log.metodo ? `${log.metodo} ` : ''}{log.ruta}
                    </Text>
                  ) : null}
                </div>
              ),
            },
            {
              accessor: 'resuelto',
              title: 'Estado',
              width: 120,
              render: (log) => (
                <Badge color={log.resuelto ? 'green' : 'yellow'} variant="light">
                  {log.resuelto ? 'Resuelto' : 'Pendiente'}
                </Badge>
              ),
            },
          ]}
          totalRecords={query.data?.Total ?? 0}
          recordsPerPage={PAGE_SIZE}
          page={page}
          onPageChange={setPage}
          fetching={query.isFetching}
          noRecordsText="No hay errores con esos filtros"
        />
      </TableCard>
    </BaseLayout>
  );
}
