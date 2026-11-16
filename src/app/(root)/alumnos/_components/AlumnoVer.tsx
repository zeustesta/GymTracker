'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { FichaSkeleton } from "@/components/Layouts/Skeletons";
import { FichaCampo } from "@/components/Layouts/FichaCampo";
import { Routes } from "@/config/routes";
import { HttpError } from "@/lib/apiFetch";
import { puedeGestionarPagos } from "@/lib/permisos";
import { buscarEnListas } from "@/lib/queryCache";
import { queryKeys } from "@/lib/queryKeys";
import type { AlumnoRowDTO } from "@/types/Alumno";
import { AlumnoService } from "@/services/AlumnoService";
import { Badge, Button, Card, SimpleGrid } from "@mantine/core";
import { IconCashPlus, IconPencil, IconUsers } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import Link from "@/components/Navegacion/Link";

export default function AlumnoVer({ id }: { id: number }) {
  const { data: session } = useSession();
  const gestionaPagos = puedeGestionarPagos(session?.user?.rol);

  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.alumnos.detail(id),
    queryFn: () => AlumnoService.GetById(id),
    // Se muestra enseguida lo que trajo la grilla; la ficha se actualiza cuando llega.
    placeholderData: () => buscarEnListas<AlumnoRowDTO>(queryClient, queryKeys.alumnos.all(), id),
  });

  if (!query.data) {
    const noExiste = query.error instanceof HttpError && query.error.status === 404;
    return (
      <BaseLayout
        title="Alumno"
        icon={IconUsers}
        loading={query.isLoading}
        skeleton={<FichaSkeleton campos={7} textoLargo />}
        skeletonTitle
        error={query.isError ? (noExiste ? "El alumno no existe." : "No se pudo cargar el alumno.") : undefined}
      />
    );
  }

  const alumno = query.data;

  return (
    <BaseLayout
      title={`${alumno.apellido}, ${alumno.nombre}`}
      icon={IconUsers}
      buttons={
        <>
          {gestionaPagos && alumno.activo ? (
            <Button component={Link} href={Routes.PagosNuevo(alumno.id)} variant="default" leftSection={<IconCashPlus size={16} />}>
              Registrar pago
            </Button>
          ) : null}
          <Button component={Link} href={Routes.AlumnoEditar(alumno.id)} leftSection={<IconPencil size={16} />}>
            Modificar
          </Button>
        </>
      }
    >
      <Card>
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <FichaCampo label="Nombre">{alumno.nombre}</FichaCampo>
          <FichaCampo label="Apellido">{alumno.apellido}</FichaCampo>
          <FichaCampo label="Documento">{alumno.nroDocumento}</FichaCampo>
          <FichaCampo label="Teléfono">{alumno.telefono}</FichaCampo>
          <FichaCampo label="Email">{alumno.email}</FichaCampo>
          <FichaCampo label="Plan">{alumno.planNombre}</FichaCampo>
          <FichaCampo label="Estado">
            <Badge color={alumno.activo ? 'green' : 'gray'}>
              {alumno.activo ? 'Activo' : 'Inactivo'}
            </Badge>
          </FichaCampo>
        </SimpleGrid>
        <SimpleGrid cols={1} mt="md">
          <FichaCampo label="Observaciones">{alumno.observaciones}</FichaCampo>
        </SimpleGrid>
      </Card>
    </BaseLayout>
  );
}
