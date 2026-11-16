'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { PlanSelect } from "@/components/Selects/PlanSelect";
import { Routes } from "@/config/routes";
import { formatFecha, formatMonto } from "@/lib/formato";
import { queryKeys } from "@/lib/queryKeys";
import { puedeGestionarPagos } from "@/lib/permisos";
import { PagoService } from "@/services/PagoService";
import { ESTADOS_PAGO_FILTRO, medioPagoLabel, type EstadoPagoFiltro } from "@/types/Pago";
import { Badge, Button, Group, Select, Text, TextInput, Tooltip } from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useDebouncedValue } from "@mantine/hooks";
import { IconCash, IconPlus, IconSearch } from "@tabler/icons-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DataTable } from "mantine-datatable";
import { AccionVer } from "@/components/Tables/AccionVer";
import { TableCard, tablaProps } from "@/components/Tables/TableCard";
import { PersonaCell } from "@/components/Tables/PersonaCell";
import { useSession } from "next-auth/react";
import Link from "@/components/Navegacion/Link";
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
  const [estado, setEstado] = useState<EstadoPagoFiltro>('VIGENTES');
  const [page, setPage] = useState(1);
  const [qFiltro] = useDebouncedValue(q.trim(), 350);
  const { data: session } = useSession();
  const gestiona = puedeGestionarPagos(session?.user?.rol);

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
    estado,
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
      error={query.isError && !query.data ? "No se pudieron cargar los pagos." : undefined}
      buttons={
        gestiona ? (
          <Button component={Link} href={Routes.PagosNuevo()} leftSection={<IconPlus size={16} />}>
            Nuevo pago
          </Button>
        ) : undefined
      }
    >
      <TableCard loading={query.isLoading} columnas={9}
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

            <Select
              label="Estado"
              data={ESTADOS_PAGO_FILTRO}
              allowDeselect={false}
              value={estado}
              onChange={(value) => {
                setEstado((value as EstadoPagoFiltro) ?? 'VIGENTES');
                setPage(1);
              }}
              w={180}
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
              render: (pago) => <AccionVer href={Routes.PagoVer(pago.id)} label="Ver pago" />,
            },
            { accessor: 'fechaPago', title: 'Fecha de pago', render: (pago) => formatFecha(pago.fechaPago) },
            {
              accessor: 'alumno',
              title: 'Alumno',
              render: (pago) => <PersonaCell nombre={pago.alumnoNombre} apellido={pago.alumnoApellido} detalle={pago.alumnoDocumento} />,
            },
            { accessor: 'planNombre', title: 'Plan' },
            { accessor: 'monto', title: 'Monto', textAlign: 'right', render: (pago) => <Text size="sm" fw={600} c="var(--app-text)">{formatMonto(pago.monto)}</Text> },
            { accessor: 'periodoDesde', title: 'Período desde', render: (pago) => formatFecha(pago.periodoDesde) },
            { accessor: 'periodoHasta', title: 'Vencimiento', render: (pago) => formatFecha(pago.periodoHasta) },
            { accessor: 'medio', title: 'Medio', render: (pago) => medioPagoLabel(pago.medio) },
            {
              accessor: 'anulado',
              title: 'Estado',
              width: 110,
              render: (pago) =>
                pago.anulado ? (
                  <Tooltip
                    multiline
                    maw={280}
                    withArrow
                    label={`Anulado${pago.anuladoEn ? ` el ${new Date(pago.anuladoEn).toLocaleDateString('es-AR')}` : ''}${pago.anuladoPor ? ` por ${pago.anuladoPor}` : ''}. Motivo: ${pago.motivoAnulacion ?? '—'}`}
                  >
                    <Badge color="red">Anulado</Badge>
                  </Tooltip>
                ) : (
                  <Badge color="green">Vigente</Badge>
                ),
            },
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
