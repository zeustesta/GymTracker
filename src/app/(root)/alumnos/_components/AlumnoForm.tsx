'use client';

import { ABMLayout } from "@/components/Layouts/ABMLayout";
import { Routes } from "@/config/routes";
import { notifyError, notifySuccess } from "@/lib/notify";
import { marcarDesactualizadas } from "@/lib/queryCache";
import { queryKeys } from "@/lib/queryKeys";
import { REQUERIDO } from "@/lib/validationMessages";
import { AlumnoService } from "@/services/AlumnoService";
import type { AlumnoRequestDTO } from "@/types/Alumno";
import { Button, Grid, GridCol, Switch, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconDeviceFloppy, IconUsers, IconX } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

interface FormValues {
  nombre: string;
  apellido: string;
  nroDocumento: string;
  telefono: string;
  email: string;
  activo: boolean;
}

const INITIAL: FormValues = {
  nombre: '',
  apellido: '',
  nroDocumento: '',
  telefono: '',
  email: '',
  activo: true,
};

function aRequest(values: FormValues): AlumnoRequestDTO {
  return {
    nombre: values.nombre.trim(),
    apellido: values.apellido.trim(),
    nroDocumento: values.nroDocumento.trim(),
    telefono: values.telefono.trim() || null,
    email: values.email.trim() || null,
    activo: values.activo,
  };
}

export function AlumnoForm() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const form = useForm<FormValues>({
    initialValues: INITIAL,
    validate: {
      nombre: (nombre) => (nombre.trim() ? null : REQUERIDO),
      apellido: (apellido) => (apellido.trim() ? null : REQUERIDO),
      nroDocumento: (nroDocumento) => (nroDocumento.trim() ? null : REQUERIDO),
    },
  });

  const mutation = useMutation({
    mutationFn: (alumno: AlumnoRequestDTO) => AlumnoService.Create(alumno),
    onSuccess: () => {
      marcarDesactualizadas(queryClient, [queryKeys.alumnos.all()]);
      notifySuccess('Alumno creado.');
      // Cuando exista la ficha, cambiar por Routes.AlumnoVer(alumno.id).
      router.replace(Routes.Alumnos);
    },
    onError: (error) => notifyError(error),
  });

  return (
    <ABMLayout
      title="Nuevo Alumno"
      icon={IconUsers}
      onSubmit={form.onSubmit((values) => mutation.mutate(aRequest(values)))}
      buttons={
        <>
          <Button variant="default" leftSection={<IconX size={16} />} type="button" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button leftSection={<IconDeviceFloppy size={16} />} type="submit" loading={mutation.isPending}>
            Guardar
          </Button>
        </>
      }
    >
      <Grid>
        <GridCol span={{ base: 12, sm: 6 }}>
          <TextInput label="Nombre" withAsterisk data-autofocus {...form.getInputProps('nombre')} />
        </GridCol>
        <GridCol span={{ base: 12, sm: 6 }}>
          <TextInput label="Apellido" withAsterisk {...form.getInputProps('apellido')} />
        </GridCol>
        <GridCol span={{ base: 12, sm: 6 }}>
          <TextInput label="Nro. de documento" withAsterisk inputMode="numeric" {...form.getInputProps('nroDocumento')} />
        </GridCol>
        <GridCol span={{ base: 12, sm: 6 }}>
          <TextInput label="Teléfono" type="tel" {...form.getInputProps('telefono')} />
        </GridCol>
        <GridCol span={{ base: 12, sm: 6 }}>
          <TextInput label="Email" type="email" {...form.getInputProps('email')} />
        </GridCol>
        <GridCol span={12}>
          <Switch label="Activo" {...form.getInputProps('activo', { type: 'checkbox' })} />
        </GridCol>
      </Grid>
    </ABMLayout>
  );
}
