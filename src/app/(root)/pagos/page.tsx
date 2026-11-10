'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { PlanSelect } from "@/components/Selects/PlanSelect";
import { Routes } from "@/config/routes";
import { formatFecha, formatMonto } from "@/lib/formato";
import { queryKeys } from "@/lib/queryKeys";
import { PagoService } from "@/services/PagoService";
import { ActionIcon, Group, Text, TextInput, Tooltip } from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useDebouncedValue } from "@mantine/hooks";
import { IconCash, IconEye, IconSearch } from "@tabler/icons-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DataTable } from "mantine-datatable";
import { TableCard, tablaProps } from "@/components/Tables/TableCard";
import { PersonaCell } from "@/components/Tables/PersonaCell";
import Link from "next/link";
import { useState } from "react";

const PAGE_SIZE = 25;

type Rango = [string | null, string | null];

const SIN_RANGO: Rango = [null, null];

/** Mientras se elige el rango solo hay un extremo: no se filtra hasta tener los dos. */
function rangoCompleto(rango: Rango): Rango {
  return rango[0] && rango[1] ? rango : SIN_RANGO;
}

export default function PagosPage() {
  const [q, setQ] = useState('');
  const [planId, setPlanId] = useState<string | null>(null);
  const [fechaPago, setFechaPago] = useState<Rango>(SIN_RANGO);
  const [vence, setVence] = useState<Rango>(SIN_RANGO);
  const [page, setPage] = useState(1);
  const [qFiltro] = useDebouncedValue(q.trim(), 350);

  const [fechaDesde, fechaHasta] = rangoCompleto(fechaPago);
  const [venceDesde, venceHasta] = rangoCompleto(vence);

  const params = {
    page,
    pageSize: PAGE_SIZE,
    q: qFiltro,
    planId,
    fechaDesde,
    fechaHasta,
    venceDesde,
    venceHasta,
  };

  const query = useQuery({
    queryKey: queryKeys.pagos.list(params),
    queryFn: () => PagoService.GetPage(params),
    placeholderData: keepPreviousData,
  });

  return (
    <BaseLayout
      eyebrow="Gestión"
      title="Pagos"
      description="Movimientos registrados y período que cubre cada cuota."
      icon={IconCash}
      withBack={false}
      loading={query.isLoading}
      error={query.isError && !query.data ? "No se pudieron cargar los pagos." : undefined}
    >
      <TableCard
        filters={
          <Group align="end">
            <TextInput
              label="Buscar alumno"
              placeholder="Nombre, apellido o documento"
              leftSection={<IconSearch size={16} />}
              value={q}
              onChange={(e) => {
                setQ(e.currentTarget.value);
                setPage(1);
              }}
              style={{ flex: 1, minWidth: 220 }}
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

            <DatePickerInput
              type="range"
              label="Fecha de pago"
              placeholder="Todas"
              valueFormat="DD/MM/YYYY"
              allowSingleDateInRange
              clearable
              value={fechaPago}
              onChange={(value) => {
                setFechaPago(value as Rango);
                setPage(1);
              }}
              miw={250}
            />

            <DatePickerInput
              type="range"
              label="Vencimiento"
              placeholder="Todos"
              valueFormat="DD/MM/YYYY"
              allowSingleDateInRange
              clearable
              value={vence}
              onChange={(value) => {
                setVence(value as Rango);
                setPage(1);
              }}
              miw={250}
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
              render: (pago) => (
                <Tooltip label="Ver alumno">
                  <ActionIcon
                    component={Link}
                    href={Routes.AlumnoVer(pago.alumnoId)}
                    variant="subtle"
                    color="gray"
                  >
                    <IconEye size={16} />
                  </ActionIcon>
                </Tooltip>
              ),
            },
            { accessor: 'fechaPago', title: 'Fecha de pago', render: (pago) => formatFecha(pago.fechaPago) },
            {
              accessor: 'alumno',
              title: 'Alumno',
              render: (pago) => <PersonaCell nombre={pago.alumnoNombre} apellido={pago.alumnoApellido} detalle={pago.alumnoDocumento} />,
            },
            { accessor: 'planNombre', title: 'Plan' },
            { accessor: 'monto', title: 'Monto', textAlign: 'right', render: (pago) => <Text size="sm" fw={600} c="gray.8">{formatMonto(pago.monto)}</Text> },
            { accessor: 'periodoDesde', title: 'Período desde', render: (pago) => formatFecha(pago.periodoDesde) },
            { accessor: 'periodoHasta', title: 'Vencimiento', render: (pago) => formatFecha(pago.periodoHasta) },
            { accessor: 'medio', title: 'Medio', render: (pago) => pago.medio ?? '—' },
          ]}
          totalRecords={query.data?.Total ?? 0}
          recordsPerPage={PAGE_SIZE}
          page={page}
          onPageChange={setPage}
          fetching={query.isFetching}
          noRecordsText="No se encontraron pagos"
        />
      </TableCard>
    </BaseLayout>
  );
}
