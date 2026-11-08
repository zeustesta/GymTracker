'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { Routes } from "@/config/routes";
import { HttpError } from "@/lib/apiFetch";
import { queryKeys } from "@/lib/queryKeys";
import { AlumnoService } from "@/services/AlumnoService";
import { Badge, Button, Card, SimpleGrid, Stack, Text } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

export default function AlumnoVer({ id }: { id: number }) {
  const query = useQuery({
    queryKey: queryKeys.alumnos.detail(id),
    queryFn: () => AlumnoService.GetById(id)
  });

  if (!query.data) {
    const error = query.error instanceof HttpError 
      ? query.error.status === 404
        ? "El alumno no existe"
        : "No se pudo cargar el alumno"
      : query.error
        ? "No se pudo cargar el alumno" 
        : undefined;

    return (
      <BaseLayout
        title="Alumno"
        loading={query.isLoading}
        error={error}
      />
    );
  }

  const alumno = query.data;

  return (
    <BaseLayout 
      title={`Alumno: ${alumno.apellido}, ${alumno.nombre}`}
      loading={query.isLoading}
      buttons={
        <Button 
          component={Link}
          href={Routes.AlumnoEditar(alumno.id)}
        >
          Editar
        </Button>
      }
    >
      <Card withBorder>
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <Stack gap={2}>
            <Text size="sm" c="dimmed">Nombre</Text>
            <Text>{alumno.nombre}</Text>
          </Stack>

          <Stack gap={2}>
            <Text size="sm" c="dimmed">Apellido</Text>
            <Text>{alumno.apellido}</Text>
          </Stack>

          <Stack gap={2}>
            <Text size="sm" c="dimmed">Documento</Text>
            <Text>{alumno.nroDocumento}</Text>
          </Stack>

          <Stack gap={2}>
            <Text size="sm" c="dimmed">Teléfono</Text>
            <Text>{alumno.telefono ?? '—'}</Text>
          </Stack>

          <Stack gap={2}>
            <Text size="sm" c="dimmed">Email</Text>
            <Text>{alumno.email ?? '—'}</Text>
          </Stack>

          <Stack gap={2}>
            <Text size="sm" c="dimmed">Plan</Text>
            <Text>{alumno.planNombre ?? '—'}</Text>
          </Stack>

          <Stack gap={2}>
            <Text size="sm" c="dimmed">Estado</Text>
            <div>
              <Badge color={alumno.activo ? 'green' : 'gray'}>
                {alumno.activo ? 'Activo' : 'Inactivo'}
              </Badge>
            </div>
          </Stack>
        </SimpleGrid>
      </Card>
    </BaseLayout>
  )
}