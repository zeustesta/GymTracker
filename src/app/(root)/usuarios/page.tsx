'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { Routes } from "@/config/routes";
import { queryKeys } from "@/lib/queryKeys";
import { UsuarioService } from "@/services/UsuarioService";
import { ROLES_USUARIO, type RolUsuario } from "@/types/Usuario";
import { ActionIcon, Badge, Button, Group, Select, TextInput, Tooltip } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { IconPencil, IconPlus, IconSearch, IconUserShield } from "@tabler/icons-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { DataTable } from "mantine-datatable";
import { TableCard, tablaProps } from "@/components/Tables/TableCard";
import { PersonaCell } from "@/components/Tables/PersonaCell";
import Link from "next/link";
import { useState } from "react";

const PAGE_SIZE = 25;

export default function UsuariosPage() {
  const [q, setQ] = useState('');
  const [rol, setRol] = useState<RolUsuario | null>(null);
  const [activo, setActivo] = useState<boolean | null>(true);
  const [page, setPage] = useState(1);
  const [qFiltro] = useDebouncedValue(q.trim(), 350);

  const params = { page, pageSize: PAGE_SIZE, q: qFiltro, rol, activo };

  const query = useQuery({
    queryKey: queryKeys.usuarios.list(params),
    queryFn: () => UsuarioService.GetPage(params),
    placeholderData: keepPreviousData,
  });

  return (
    <BaseLayout
      eyebrow="Administración"
      title="Usuarios"
      description="Quién puede ingresar al sistema y con qué rol."
      icon={IconUserShield}
      withBack={false}
      loading={query.isLoading}
      error={query.isError && !query.data ? "No se pudieron cargar los usuarios." : undefined}
      buttons={
        <Button component={Link} href={Routes.UsuariosNuevo} leftSection={<IconPlus size={16} />}>
          Nuevo usuario
        </Button>
      }
    >
      <TableCard
        filters={
          <Group align="end">
            <TextInput
              label="Buscar"
              placeholder="Email o nombre"
              leftSection={<IconSearch size={16} />}
              value={q}
              onChange={(e) => {
                setQ(e.currentTarget.value);
                setPage(1);
              }}
              style={{ flex: 1 }}
            />
            <Select
              label="Rol"
              placeholder="Todos"
              clearable
              data={ROLES_USUARIO}
              value={rol}
              onChange={(value) => {
                setRol(value as RolUsuario | null);
                setPage(1);
              }}
            />
            <Select
              label="Activo"
              placeholder="Todos"
              clearable
              data={[
                { value: 'true', label: 'Sí' },
                { value: 'false', label: 'No' },
              ]}
              value={activo === null ? null : String(activo)}
              onChange={(value) => {
                setActivo(value === null ? null : value === 'true');
                setPage(1);
              }}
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
              render: (usuario) => (
                <Tooltip label="Modificar usuario">
                  <ActionIcon component={Link} href={Routes.UsuarioEditar(usuario.id)} variant="subtle" color="gray">
                    <IconPencil size={16} />
                  </ActionIcon>
                </Tooltip>
              ),
            },
            {
              accessor: 'email',
              title: 'Usuario',
              render: (usuario) => (
                <PersonaCell
                  nombre={usuario.nombre ?? usuario.email}
                  detalle={usuario.nombre ? usuario.email : null}
                  color={usuario.rol === 'ADMINISTRADOR' ? 'grape' : 'blue'}
                />
              ),
            },
            {
              accessor: 'rol',
              title: 'Rol',
              width: 150,
              render: (usuario) => (
                <Badge color={usuario.rol === 'ADMINISTRADOR' ? 'grape' : 'blue'} variant="light">
                  {usuario.rol === 'ADMINISTRADOR' ? 'Administrador' : 'Profesor'}
                </Badge>
              ),
            },
            {
              accessor: 'activo',
              title: 'Estado',
              width: 110,
              render: (usuario) => (
                <Badge color={usuario.activo ? 'green' : 'gray'} variant="light">
                  {usuario.activo ? 'Activo' : 'Inactivo'}
                </Badge>
              ),
            },
            {
              accessor: 'googleVinculado',
              title: 'Ya entró',
              width: 100,
              render: (usuario) => (usuario.googleVinculado ? 'Sí' : 'No'),
            },
          ]}
          totalRecords={query.data?.Total ?? 0}
          recordsPerPage={PAGE_SIZE}
          page={page}
          onPageChange={setPage}
          fetching={query.isFetching}
          noRecordsText="No se encontraron usuarios"
        />
      </TableCard>
    </BaseLayout>
  );
}
