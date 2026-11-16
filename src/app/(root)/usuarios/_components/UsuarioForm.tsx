'use client';

import { ABMLayout } from "@/components/Layouts/ABMLayout";
import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { FormSkeleton } from "@/components/Layouts/Skeletons";
import { Routes } from "@/config/routes";
import { HttpError } from "@/lib/apiFetch";
import { notifyError, notifySuccess } from "@/lib/notify";
import { marcarDesactualizadas } from "@/lib/queryCache";
import { queryKeys } from "@/lib/queryKeys";
import { REQUERIDO } from "@/lib/validationMessages";
import { UsuarioService } from "@/services/UsuarioService";
import { ROLES_USUARIO, type RolUsuario, type UsuarioRowDTO } from "@/types/Usuario";
import { LabelConAyuda } from "@/components/Forms/LabelConAyuda";
import { SwitchActivo } from "@/components/Forms/SwitchActivo";
import { Button, Grid, GridCol, Select, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconDeviceFloppy, IconUserShield, IconX } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMutacionUnica } from "@/lib/useMutacionUnica";
import { useNavegacion } from "@/lib/useNavegacion";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface FormValues {
  email: string;
  nombre: string;
  rol: RolUsuario;
  activo: boolean;
}

const INITIAL: FormValues = { email: '', nombre: '', rol: 'PROFESOR', activo: true };

function aFormValues(usuario: UsuarioRowDTO): FormValues {
  return {
    email: usuario.email,
    nombre: usuario.nombre ?? '',
    rol: usuario.rol,
    activo: usuario.activo,
  };
}

/** Alta (sin `id`) o modificacion. En modificacion el form se monta recien con el usuario cargado. */
export function UsuarioForm({ id }: { id?: string }) {
  const query = useQuery({
    queryKey: queryKeys.usuarios.detail(id ?? ''),
    queryFn: () => UsuarioService.GetById(id as string),
    enabled: id !== undefined,
  });

  if (id === undefined) return <UsuarioFormEditor initial={INITIAL} />;

  if (!query.data) {
    const noExiste = query.error instanceof HttpError && query.error.status === 404;
    return (
      <BaseLayout
        title="Modificar usuario"
        icon={IconUserShield}
        loading={query.isLoading}
        skeleton={<FormSkeleton campos={[{ base: 12, sm: 6 }, { base: 12, sm: 6 }, { base: 12, sm: 6 }, { base: 12, sm: 6 }]} />}
        error={query.isError ? (noExiste ? "El usuario no existe." : "No se pudo cargar el usuario.") : undefined}
      />
    );
  }

  return <UsuarioFormEditor id={id} initial={aFormValues(query.data)} />;
}

function UsuarioFormEditor({ id, initial }: { id?: string; initial: FormValues }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const navegacion = useNavegacion();
  const { data: session } = useSession();
  const esEdicion = id !== undefined;
  // El admin no puede quitarse el rol ni desactivarse (el servidor tambien lo valida).
  const esPropio = esEdicion && id === session?.user?.id;

  const form = useForm<FormValues>({
    initialValues: initial,
    validate: {
      email: (email) => (esEdicion || email.trim() ? null : REQUERIDO),
    },
  });

  // unaVez: al guardar navega a la ficha; hasta que cambia la pagina no se puede volver a enviar.
  const mutation = useMutacionUnica({
    unaVez: true,
    mutationFn: (values: FormValues) => {
      const body = { nombre: values.nombre.trim() || null, rol: values.rol, activo: values.activo };
      return esEdicion
        ? UsuarioService.Update(id, body)
        : UsuarioService.Create({ ...body, email: values.email.trim() });
    },
    onSuccess: (usuario) => {
      marcarDesactualizadas(queryClient, [queryKeys.usuarios.all()]);
      queryClient.setQueryData(queryKeys.usuarios.detail(usuario.id), usuario);
      notifySuccess(esEdicion ? 'Usuario modificado.' : 'Usuario creado. Ya puede entrar con su cuenta de Google.');
      router.replace(Routes.UsuarioVer(usuario.id));
    },
    onError: (error) => notifyError(error),
  });

  return (
    <ABMLayout
      title={esEdicion ? "Modificar usuario" : "Nuevo usuario"}
      icon={IconUserShield}
      onSubmit={form.onSubmit((values) => mutation.mutate(values))}
      buttons={
        <>
          <Button variant="default" leftSection={<IconX size={16} />} type="button" onClick={navegacion.back}>
            Cancelar
          </Button>
          <Button leftSection={<IconDeviceFloppy size={16} />} type="submit" loading={mutation.isPending || mutation.isSuccess}>
            Guardar
          </Button>
        </>
      }
    >
      <Grid>
        <GridCol span={{ base: 12, sm: 6 }}>
          <TextInput
            label={<LabelConAyuda label="Email" ayuda={esEdicion ? "No se puede modificar: es el de su cuenta de Google" : "El de su cuenta de Google"} />}
            placeholder="profesor@gmail.com"
            type="email"
            withAsterisk={!esEdicion}
            disabled={esEdicion}
            data-autofocus={!esEdicion || undefined}
            {...form.getInputProps('email')}
          />
        </GridCol>
        <GridCol span={{ base: 12, sm: 6 }}>
          <TextInput label="Nombre" placeholder="Juan Pérez" {...form.getInputProps('nombre')} />
        </GridCol>
        <GridCol span={{ base: 12, sm: 6 }}>
          <Select
            label={<LabelConAyuda label="Rol" ayuda={esPropio ? "No podés cambiar tu propio rol" : "El Administrador además gestiona los usuarios"} />}
            data={ROLES_USUARIO}
            allowDeselect={false}
            withAsterisk
            disabled={esPropio}
            {...form.getInputProps('rol')}
          />
        </GridCol>
        <GridCol span={{ base: 12, sm: 6 }}>
          <SwitchActivo
            ayuda={esPropio ? "No podés desactivar tu propio usuario" : "Inactivo: no puede entrar y se cierra su sesión"}
            disabled={esPropio}
            {...form.getInputProps('activo', { type: 'checkbox' })}
          />
        </GridCol>
      </Grid>
    </ABMLayout>
  );
}
