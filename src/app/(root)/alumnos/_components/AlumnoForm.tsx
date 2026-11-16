'use client';

import { ABMLayout } from "@/components/Layouts/ABMLayout";
import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { FormSkeleton } from "@/components/Layouts/Skeletons";
import { PlanSelect } from "@/components/Selects/PlanSelect";
import { Routes } from "@/config/routes";
import { HttpError } from "@/lib/apiFetch";
import { notifyError, notifySuccess } from "@/lib/notify";
import { marcarDesactualizadas } from "@/lib/queryCache";
import { queryKeys } from "@/lib/queryKeys";
import { REQUERIDO } from "@/lib/validationMessages";
import { AlumnoService } from "@/services/AlumnoService";
import { OBSERVACIONES_MAX, type AlumnoRequestDTO, type AlumnoRowDTO } from "@/types/Alumno";
import { SwitchActivo } from "@/components/Forms/SwitchActivo";
import { Button, Grid, GridCol, Textarea, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconDeviceFloppy, IconUsers, IconX } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMutacionUnica } from "@/lib/useMutacionUnica";
import { useNavegacion } from "@/lib/useNavegacion";
import { useRouter } from "next/navigation";

interface FormValues {
  nombre: string;
  apellido: string;
  nroDocumento: string;
  telefono: string;
  email: string;
  observaciones: string;
  activo: boolean;
  /** Id del plan como texto (es lo que maneja el combo). */
  planId: string | null;
}

const INITIAL: FormValues = {
  nombre: '',
  apellido: '',
  nroDocumento: '',
  telefono: '',
  email: '',
  observaciones: '',
  activo: true,
  planId: null,
};

/** Alumno de la API -> valores del form (los null pasan a '' para los inputs). */
function aFormValues(alumno: AlumnoRowDTO): FormValues {
  return {
    nombre: alumno.nombre,
    apellido: alumno.apellido,
    nroDocumento: alumno.nroDocumento,
    telefono: alumno.telefono,
    email: alumno.email ?? '',
    observaciones: alumno.observaciones ?? '',
    activo: alumno.activo,
    planId: alumno.planId === null ? null : String(alumno.planId),
  };
}

/** Valores del form -> body de la API (los '' pasan a null). */
function aRequest(values: FormValues): AlumnoRequestDTO {
  return {
    nombre: values.nombre.trim(),
    apellido: values.apellido.trim(),
    nroDocumento: values.nroDocumento.trim(),
    telefono: values.telefono.trim(),
    email: values.email.trim() || null,
    observaciones: values.observaciones.trim() || null,
    activo: values.activo,
    planId: values.planId === null ? null : Number(values.planId),
  };
}

/**
 * Alta (sin `id`) o modificacion (con `id`). En modificacion primero se carga el
 * alumno, y recien con los datos se monta el editor con esos valores iniciales.
 */
export function AlumnoForm({ id }: { id?: number }) {
  const query = useQuery({
    queryKey: queryKeys.alumnos.detail(id ?? 0),
    queryFn: () => AlumnoService.GetById(id as number),
    // Sin id (alta) no hay nada que cargar.
    enabled: id !== undefined,
  });

  if (id === undefined) return <AlumnoFormEditor initial={INITIAL} />;

  if (!query.data) {
    const noExiste = query.error instanceof HttpError && query.error.status === 404;
    return (
      <BaseLayout
        title="Modificar Alumno"
        icon={IconUsers}
        loading={query.isLoading}
        skeleton={<FormSkeleton campos={[{ base: 12, sm: 4 }, { base: 12, sm: 4 }, { base: 12, sm: 4 }, { base: 12, sm: 4 }, { base: 12, sm: 4 }, { base: 12, sm: 4 }, { base: 12, sm: 4 }]} textarea />}
        error={query.isError ? (noExiste ? "El alumno no existe." : "No se pudo cargar el alumno.") : undefined}
      />
    );
  }

  return <AlumnoFormEditor id={id} initial={aFormValues(query.data)} />;
}

function AlumnoFormEditor({ id, initial }: { id?: number; initial: FormValues }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const navegacion = useNavegacion();
  const esEdicion = id !== undefined;

  const form = useForm<FormValues>({
    initialValues: initial,
    validate: {
      nombre: (nombre) => (nombre.trim() ? null : REQUERIDO),
      apellido: (apellido) => (apellido.trim() ? null : REQUERIDO),
      nroDocumento: (nroDocumento) => (nroDocumento.trim() ? null : REQUERIDO),
      telefono: (telefono) => (telefono.trim() ? null : REQUERIDO),
    },
  });

  // unaVez: al guardar navega a la ficha; hasta que cambia la pagina no se puede volver a enviar.
  const mutation = useMutacionUnica({
    unaVez: true,
    mutationFn: (alumno: AlumnoRequestDTO) =>
      esEdicion ? AlumnoService.Update(id, alumno) : AlumnoService.Create(alumno),
    onSuccess: (alumno) => {
      marcarDesactualizadas(queryClient, [queryKeys.alumnos.all()]);
      // La API devuelve el alumno completo: la ficha lo muestra sin volver a pedirlo.
      queryClient.setQueryData(queryKeys.alumnos.detail(alumno.id), alumno);
      notifySuccess(esEdicion ? 'Alumno modificado.' : 'Alumno creado.');
      router.replace(Routes.AlumnoVer(alumno.id));
    },
    onError: (error) => notifyError(error),
  });

  return (
    <ABMLayout
      title={esEdicion ? "Modificar Alumno" : "Nuevo Alumno"}
      icon={IconUsers}
      onSubmit={form.onSubmit((values) => mutation.mutate(aRequest(values)))}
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
        <GridCol span={{ base: 12, sm: 4 }}>
          <TextInput label="Nombre" withAsterisk data-autofocus {...form.getInputProps('nombre')} />
        </GridCol>
        <GridCol span={{ base: 12, sm: 4 }}>
          <TextInput label="Apellido" withAsterisk {...form.getInputProps('apellido')} />
        </GridCol>
        <GridCol span={{ base: 12, sm: 4 }}>
          <TextInput label="Nro. de documento" withAsterisk inputMode="numeric" {...form.getInputProps('nroDocumento')} />
        </GridCol>
        <GridCol span={{ base: 12, sm: 4 }}>
          <TextInput label="Teléfono" withAsterisk type="tel" {...form.getInputProps('telefono')} />
        </GridCol>
        <GridCol span={{ base: 12, sm: 4 }}>
          <TextInput label="Email" type="email" {...form.getInputProps('email')} />
        </GridCol>
        <GridCol span={{ base: 12, sm: 4 }}>
          <PlanSelect
            label="Plan"
            placeholder="Sin plan"
            clearable
            asignando={{ planActualId: initial.planId }}
            {...form.getInputProps('planId')}
          />
        </GridCol>
        <GridCol span={{ base: 12, sm: 4 }}>
          <SwitchActivo {...form.getInputProps('activo', { type: 'checkbox' })} />
        </GridCol>
        <GridCol span={12}>
          {/* 8 filas = ~200px; crece con el texto hasta 16 filas y despues scrollea. */}
          <Textarea
            label="Observaciones"
            placeholder="Lesiones, horarios, indicaciones, etc."
            autosize
            minRows={8}
            maxRows={16}
            maxLength={OBSERVACIONES_MAX}
            {...form.getInputProps('observaciones')}
          />
        </GridCol>
      </Grid>
    </ABMLayout>
  );
}
