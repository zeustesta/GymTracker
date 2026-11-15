'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { FichaCampo } from "@/components/Layouts/FichaCampo";
import { Routes } from "@/config/routes";
import { HttpError } from "@/lib/apiFetch";
import { queryKeys } from "@/lib/queryKeys";
import { UsuarioService } from "@/services/UsuarioService";
import { Badge, Button, Card, SimpleGrid } from "@mantine/core";
import { IconPencil, IconUserShield } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

export function UsuarioVer({ id }: { id: string }) {
  const query = useQuery({
    queryKey: queryKeys.usuarios.detail(id),
    queryFn: () => UsuarioService.GetById(id),
  });

  if (!query.data) {
    const noExiste = query.error instanceof HttpError && query.error.status === 404;
    return (
      <BaseLayout
        title="Usuario"
        icon={IconUserShield}
        loading={query.isLoading}
        error={query.isError ? (noExiste ? "El usuario no existe." : "No se pudo cargar el usuario.") : undefined}
      />
    );
  }

  const usuario = query.data;
  const esAdmin = usuario.rol === 'ADMINISTRADOR';

  return (
    <BaseLayout
      title={usuario.nombre ?? usuario.email}
      icon={IconUserShield}
      buttons={
        <Button component={Link} href={Routes.UsuarioEditar(usuario.id)} leftSection={<IconPencil size={16} />}>
          Modificar
        </Button>
      }
    >
      <Card>
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <FichaCampo label="Email">{usuario.email}</FichaCampo>
          <FichaCampo label="Nombre">{usuario.nombre}</FichaCampo>
          <FichaCampo label="Rol">
            <Badge color={esAdmin ? 'grape' : 'blue'}>{esAdmin ? 'Administrador' : 'Profesor'}</Badge>
          </FichaCampo>
          <FichaCampo label="Estado">
            <Badge color={usuario.activo ? 'green' : 'gray'}>{usuario.activo ? 'Activo' : 'Inactivo'}</Badge>
          </FichaCampo>
          <FichaCampo label="Ya entró">{usuario.googleVinculado ? 'Sí' : 'No'}</FichaCampo>
        </SimpleGrid>
      </Card>
    </BaseLayout>
  );
}
