'use client';

import { queryKeys } from "@/lib/queryKeys";
import { AlumnoService } from "@/services/AlumnoService";
import { Select, type SelectProps } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";

interface AlumnoSelectProps extends Omit<SelectProps, 'data'> {
  /** Solo alumnos activos (para registrar un pago). */
  soloActivos?: boolean;
}

/** Combo de alumnos con busqueda por nombre, apellido o documento. El valor es el id como texto. */
export function AlumnoSelect({ soloActivos, error, ...props }: AlumnoSelectProps) {
  const query = useQuery({
    queryKey: queryKeys.alumnos.catalogo(),
    queryFn: AlumnoService.GetAll,
  });

  const data = (query.data ?? [])
    .filter((alumno) => !soloActivos || alumno.activo || String(alumno.id) === props.value)
    .map((alumno) => ({
      value: String(alumno.id),
      label: `${alumno.apellido}, ${alumno.nombre} (${alumno.nroDocumento})`,
    }));

  return (
    <Select
      searchable
      nothingFoundMessage="No hay alumnos con ese nombre o documento"
      {...props}
      data={data}
      error={query.isError ? "No se pudieron cargar los alumnos." : error}
    />
  );
}
