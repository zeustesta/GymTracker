'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { FichaSkeleton } from "@/components/Layouts/Skeletons";
import { FichaCampo } from "@/components/Layouts/FichaCampo";
import { Routes } from "@/config/routes";
import { HttpError } from "@/lib/apiFetch";
import { buscarEnListas } from "@/lib/queryCache";
import { queryKeys } from "@/lib/queryKeys";
import { EjercicioService } from "@/services/EjercicioService";
import { equipamientoLabel, grupoMuscularLabel, type EjercicioRowDTO } from "@/types/Ejercicio";
import { Badge, Button, Card, SimpleGrid } from "@mantine/core";
import { IconBarbell, IconPencil, IconTrash } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "@/components/Navegacion/Link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EliminarEjercicioModal } from "./EliminarEjercicioModal";

export function EjercicioVer({ id }: { id: number }) {
  const router = useRouter();
  const [eliminando, setEliminando] = useState(false);

  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.ejercicios.detail(id),
    queryFn: () => EjercicioService.GetById(id),
    // Se muestra enseguida lo que trajo la grilla; la ficha se actualiza cuando llega.
    placeholderData: () => buscarEnListas<EjercicioRowDTO>(queryClient, queryKeys.ejercicios.all(), id),
  });

  if (!query.data) {
    const noExiste = query.error instanceof HttpError && query.error.status === 404;
    return (
      <BaseLayout
        title="Ejercicio"
        icon={IconBarbell}
        loading={query.isLoading}
        skeleton={<FichaSkeleton campos={4} textoLargo />}
        skeletonTitle
        error={query.isError ? (noExiste ? "El ejercicio no existe." : "No se pudo cargar el ejercicio.") : undefined}
      />
    );
  }

  const ejercicio = query.data;

  return (
    <BaseLayout
      title={ejercicio.nombre}
      icon={IconBarbell}
      buttons={
        <>
          <Button variant="light" color="red" leftSection={<IconTrash size={16} />} onClick={() => setEliminando(true)}>
            Eliminar
          </Button>
          <Button component={Link} href={Routes.EjercicioEditar(ejercicio.id)} leftSection={<IconPencil size={16} />}>
            Modificar
          </Button>
        </>
      }
    >
      <EliminarEjercicioModal
        ejercicio={eliminando ? ejercicio : null}
        onClose={() => setEliminando(false)}
        onEliminado={() => router.replace(Routes.Ejercicios)}
      />

      <Card>
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <FichaCampo label="Nombre">{ejercicio.nombre}</FichaCampo>
          <FichaCampo label="Estado">
            <Badge color={ejercicio.activo ? 'green' : 'gray'}>
              {ejercicio.activo ? 'Activo' : 'Inactivo'}
            </Badge>
          </FichaCampo>
          <FichaCampo label="Grupo muscular">
            <Badge color="blue">{grupoMuscularLabel(ejercicio.grupoMuscular)}</Badge>
          </FichaCampo>
          <FichaCampo label="Equipamiento">{equipamientoLabel(ejercicio.equipamiento)}</FichaCampo>
        </SimpleGrid>
        <SimpleGrid cols={1} mt="md">
          <FichaCampo label="Descripción">{ejercicio.descripcion}</FichaCampo>
        </SimpleGrid>
      </Card>
    </BaseLayout>
  );
}
