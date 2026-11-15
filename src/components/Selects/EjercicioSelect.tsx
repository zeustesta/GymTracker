'use client';

import { queryKeys } from "@/lib/queryKeys";
import { EjercicioService } from "@/services/EjercicioService";
import { Select, type SelectProps } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";

const MAX_OPCIONES = 30;

interface EjercicioSelectProps extends Omit<SelectProps, 'data' | 'value' | 'onChange' | 'searchValue' | 'onSearchChange'> {
  value: number | null;
  /** Nombre del ejercicio elegido, para mostrarlo aunque no este entre los resultados de la busqueda. */
  nombre?: string;
  onChange: (ejercicio: { id: number; nombre: string } | null) => void;
}

/**
 * Combo de ejercicios activos. El catalogo es grande (cientos), asi que no se trae
 * entero: busca en el servidor a medida que se escribe y muestra los primeros resultados.
 */
export function EjercicioSelect({ value, nombre, onChange, error, ...props }: EjercicioSelectProps) {
  const [busqueda, setBusqueda] = useState('');
  const [busquedaFiltro] = useDebouncedValue(busqueda.trim(), 300);

  const params = { page: 1, pageSize: MAX_OPCIONES, q: busquedaFiltro, activo: true };

  const query = useQuery({
    queryKey: queryKeys.ejercicios.list(params),
    queryFn: () => EjercicioService.GetPage(params),
    placeholderData: keepPreviousData,
  });

  const data = (query.data?.Items ?? []).map((ejercicio) => ({ value: String(ejercicio.id), label: ejercicio.nombre }));
  if (value !== null && nombre && !data.some((opcion) => opcion.value === String(value))) {
    data.unshift({ value: String(value), label: nombre });
  }

  return (
    <Select
      searchable
      clearable
      placeholder="Buscá un ejercicio"
      nothingFoundMessage={query.isFetching ? "Buscando..." : "No hay ejercicios con ese nombre"}
      {...props}
      data={data}
      // La busqueda la hace el servidor: no se vuelve a filtrar en el navegador.
      filter={({ options }) => options}
      searchValue={busqueda}
      onSearchChange={setBusqueda}
      value={value === null ? null : String(value)}
      onChange={(valor, opcion) => onChange(valor ? { id: Number(valor), nombre: opcion?.label ?? '' } : null)}
      error={query.isError ? "No se pudieron cargar los ejercicios." : error}
    />
  );
}
