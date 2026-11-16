'use client';

import { StatCard } from "@/components/Cards/StatCard";
import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { PersonaCell } from "@/components/Tables/PersonaCell";
import { TableCard, tablaProps } from "@/components/Tables/TableCard";
import { Routes } from "@/config/routes";
import { formatFecha } from "@/lib/formato";
import { queryKeys } from "@/lib/queryKeys";
import { DIAS_POR_VENCER, ESTADOS_VENCIMIENTO, textoDias } from "@/lib/vencimiento";
import { VencimientoService } from "@/services/VencimientoService";
import type { EstadoVencimiento } from "@/types/Vencimiento";
import { ActionIcon, Badge, Group, SegmentedControl, SimpleGrid, Text, TextInput, Tooltip } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { IconAlertTriangle, IconCalendarDue, IconCashPlus, IconCircleCheck, IconClockHour4, IconEye, IconSearch, IconUserQuestion } from "@tabler/icons-react";
import { puedeGestionarPagos } from "@/lib/permisos";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { DataTable } from "mantine-datatable";
import Link from "@/components/Navegacion/Link";
import { useState } from "react";

const PAGE_SIZE = 25;

type Filtro = EstadoVencimiento | 'TODOS';

const TARJETAS: { estado: EstadoVencimiento; label: string; icon: typeof IconAlertTriangle; detail: string }[] = [
  { estado: 'VENCIDO', label: 'Cuotas vencidas', icon: IconAlertTriangle, detail: 'Hay que cobrarlas' },
  { estado: 'POR_VENCER', label: 'Por vencer', icon: IconClockHour4, detail: `En los próximos ${DIAS_POR_VENCER} días` },
  { estado: 'AL_DIA', label: 'Al día', icon: IconCircleCheck, detail: 'Con la cuota paga' },
  { estado: 'SIN_PAGOS', label: 'Sin pagos', icon: IconUserQuestion, detail: 'Nunca registraron un pago' },
];

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export default function VencimientosPage() {
  const { data: session } = useSession();
  const gestionaPagos = puedeGestionarPagos(session?.user?.rol);
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState<Filtro>('TODOS');
  const [page, setPage] = useState(1);
  const [qFiltro] = useDebouncedValue(normalizar(q.trim()), 250);

  const query = useQuery({
    queryKey: queryKeys.vencimientos.all(),
    queryFn: VencimientoService.GetAll,
  });

  const todos = query.data ?? [];

  const cantidad = (e: EstadoVencimiento) => todos.filter((item) => item.estado === e).length;

  const filtrados = todos.filter((item) =>
    (estado === 'TODOS' || item.estado === estado)
    && (!qFiltro
      || normalizar(`${item.nombre} ${item.apellido}`).includes(qFiltro)
      || item.nroDocumento.includes(qFiltro))
  );

  const pagina = filtrados.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const cambiarEstado = (nuevo: Filtro) => {
    setEstado((actual) => (actual === nuevo ? 'TODOS' : nuevo));
    setPage(1);
  };

  return (
    <BaseLayout
      eyebrow="Gestión"
      title="Vencimientos"
      description="Estado de la cuota mensual de cada alumno activo, según su último pago."
      icon={IconCalendarDue}
      withBack={false}
      error={query.isError && !query.data ? "No se pudieron cargar los vencimientos." : undefined}
    >
      <SimpleGrid cols={{ base: 2, lg: 4 }} spacing="md">
        {TARJETAS.map((tarjeta) => (
          <StatCard
            key={tarjeta.estado}
            icon={tarjeta.icon}
            label={tarjeta.label}
            value={query.data ? cantidad(tarjeta.estado) : '—'}
            detail={tarjeta.detail}
            color={ESTADOS_VENCIMIENTO[tarjeta.estado].color}
            active={estado === tarjeta.estado}
            onClick={() => cambiarEstado(tarjeta.estado)}
          />
        ))}
      </SimpleGrid>

      <TableCard loading={query.isLoading} columnas={7}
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

            <SegmentedControl
              visibleFrom="md"
              value={estado}
              onChange={(value) => {
                setEstado(value as Filtro);
                setPage(1);
              }}
              data={[
                { value: 'TODOS', label: 'Todos' },
                ...TARJETAS.map((t) => ({ value: t.estado, label: ESTADOS_VENCIMIENTO[t.estado].label })),
              ]}
            />
          </Group>
        }
      >
        <DataTable
          {...tablaProps}
          idAccessor="alumnoId"
          records={pagina}
          columns={[
            {
              accessor: 'acciones',
              title: '',
              width: 90,
              render: (item) => (
                <Group gap={4} wrap="nowrap">
                  <Tooltip label="Ver alumno">
                    <ActionIcon component={Link} href={Routes.AlumnoVer(item.alumnoId)} variant="subtle" color="gray">
                      <IconEye size={16} />
                    </ActionIcon>
                  </Tooltip>
                  {gestionaPagos ? (
                    <Tooltip label="Registrar pago">
                      <ActionIcon component={Link} href={Routes.PagosNuevo(item.alumnoId)} variant="subtle" color="gray">
                        <IconCashPlus size={16} />
                      </ActionIcon>
                    </Tooltip>
                  ) : null}
                </Group>
              ),
            },
            {
              accessor: 'apellido',
              title: 'Alumno',
              render: (item) => <PersonaCell nombre={item.nombre} apellido={item.apellido} detalle={item.nroDocumento} />,
            },
            { accessor: 'planNombre', title: 'Plan', render: (item) => item.planNombre ?? '—' },
            { accessor: 'telefono', title: 'Teléfono', render: (item) => item.telefono || '—' },
            { accessor: 'ultimoPago', title: 'Último pago', render: (item) => (item.ultimoPago ? formatFecha(item.ultimoPago) : '—') },
            {
              accessor: 'vence',
              title: 'Vence',
              render: (item) =>
                item.vence ? (
                  <div>
                    <Text size="sm" fw={600} c="var(--app-text)">{formatFecha(item.vence)}</Text>
                    <Text size="xs" c={item.estado === 'VENCIDO' ? 'red.6' : 'var(--app-text-muted)'}>{textoDias(item.dias)}</Text>
                  </div>
                ) : '—',
            },
            {
              accessor: 'estado',
              title: 'Estado',
              width: 130,
              render: (item) => (
                <Badge color={ESTADOS_VENCIMIENTO[item.estado].color}>
                  {ESTADOS_VENCIMIENTO[item.estado].label}
                </Badge>
              ),
            },
          ]}
          totalRecords={filtrados.length}
          recordsPerPage={PAGE_SIZE}
          page={page}
          onPageChange={setPage}
          fetching={query.isFetching}
          noRecordsText="No hay alumnos en este estado"
        />
      </TableCard>
    </BaseLayout>
  );
}
