'use client';

import { queryKeys } from "@/lib/queryKeys";
import { PlanService } from "@/services/PlanService";
import { Select, type SelectProps } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";

interface PlanSelectProps extends Omit<SelectProps, 'data'> {
  /**
   * Para asignar un plan: oculta los inactivos, salvo este id (el que ya tiene
   * asignado). Sin esta prop lista todos, que es lo que necesita un filtro.
   */
  asignando?: { planActualId: string | null };
}

/** Combo de planes. El valor es el id del plan como texto. */
export function PlanSelect({ asignando, error, ...props }: PlanSelectProps) {
  const query = useQuery({
    queryKey: queryKeys.planes.catalogo(),
    queryFn: PlanService.GetAll,
  });

  const data = (query.data ?? [])
    .filter((plan) => !asignando || plan.activo || String(plan.id) === asignando.planActualId)
    .map((plan) => ({
      value: String(plan.id),
      label: plan.activo ? plan.nombre : `${plan.nombre} (inactivo)`,
    }));

  return (
    <Select
      {...props}
      data={data}
      error={query.isError ? "No se pudieron cargar los planes." : error}
    />
  );
}
