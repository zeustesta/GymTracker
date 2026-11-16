'use client';

import { StatCard } from "@/components/Cards/StatCard";
import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { Routes } from "@/config/routes";
import { useNavegacion } from "@/lib/useNavegacion";
import { formatMonto } from "@/lib/formato";
import { queryKeys } from "@/lib/queryKeys";
import { DIAS_POR_VENCER } from "@/lib/vencimiento";
import { PagoService } from "@/services/PagoService";
import { VencimientoService } from "@/services/VencimientoService";
import { SimpleGrid } from "@mantine/core";
import { IconAlertTriangle, IconCash, IconClockHour4, IconUsers } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";

export default function HomePage() {
  const navegacion = useNavegacion();

  // Vencimientos trae una fila por alumno activo, asi que sirve para las tres primeras tarjetas.
  const vencimientos = useQuery({
    queryKey: queryKeys.vencimientos.all(),
    queryFn: VencimientoService.GetAll,
  });

  const resumenMes = useQuery({
    queryKey: queryKeys.pagos.resumenMes(),
    queryFn: PagoService.GetResumenMes,
  });

  const filas = vencimientos.data;
  const contar = (cumple: (estado: string) => boolean) =>
    filas ? filas.filter((f) => cumple(f.estado)).length : '—';

  return (
    <BaseLayout
      eyebrow="Panel general"
      title="Resumen de alumnos y pagos"
      description="Alumnos, pagos y vencimientos de cuotas del gimnasio."
      withBack={false}
      error={vencimientos.isError || resumenMes.isError ? "No se pudieron cargar los datos del panel." : undefined}
    >
      <SimpleGrid cols={{ base: 1, xs: 2, lg: 4 }} spacing="md">
        <StatCard
          icon={IconUsers}
          label="Alumnos activos"
          value={filas ? filas.length : '—'}
          color="blue"
          onClick={() => navegacion.push(Routes.Alumnos)}
        />
        <StatCard
          icon={IconAlertTriangle}
          label="Cuotas pendientes"
          value={contar((e) => e === 'VENCIDO' || e === 'SIN_PAGOS')}
          detail="Vencidas o sin pagos"
          color="red"
          onClick={() => navegacion.push(Routes.Vencimientos)}
        />
        <StatCard
          icon={IconClockHour4}
          label="Vencen esta semana"
          value={contar((e) => e === 'POR_VENCER')}
          detail={`En los próximos ${DIAS_POR_VENCER} días`}
          color="yellow"
          onClick={() => navegacion.push(Routes.Vencimientos)}
        />
        <StatCard
          icon={IconCash}
          label="Ingresos del mes"
          value={resumenMes.data ? formatMonto(resumenMes.data.ingresos) : '—'}
          detail={resumenMes.data ? `${resumenMes.data.cantidad} pagos registrados` : undefined}
          color="green"
          onClick={() => navegacion.push(Routes.Pagos)}
        />
      </SimpleGrid>
    </BaseLayout>
  );
}
