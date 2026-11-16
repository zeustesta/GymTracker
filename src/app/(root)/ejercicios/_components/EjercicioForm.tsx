'use client';

import { SwitchActivo } from "@/components/Forms/SwitchActivo";
import { ABMLayout } from "@/components/Layouts/ABMLayout";
import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { FormSkeleton } from "@/components/Layouts/Skeletons";
import { Routes } from "@/config/routes";
import { HttpError } from "@/lib/apiFetch";
import { notifyError, notifySuccess } from "@/lib/notify";
import { marcarDesactualizadas } from "@/lib/queryCache";
import { queryKeys } from "@/lib/queryKeys";
import { REQUERIDO } from "@/lib/validationMessages";
import { EjercicioService } from "@/services/EjercicioService";
import {
  EQUIPAMIENTOS,
  GRUPOS_MUSCULARES,
  type EjercicioRequestDTO,
  type EjercicioRowDTO,
  type Equipamiento,
  type GrupoMuscular,
} from "@/types/Ejercicio";
import { Button, Grid, GridCol, Select, Textarea, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconBarbell, IconDeviceFloppy, IconX } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMutacionUnica } from "@/lib/useMutacionUnica";
import { useNavegacion } from "@/lib/useNavegacion";
import { useRouter } from "next/navigation";

interface FormValues {
  nombre: string;
  grupoMuscular: string | null;
  equipamiento: string | null;
  descripcion: string;
  activo: boolean;
}

const INITIAL: FormValues = { nombre: '', grupoMuscular: null, equipamiento: null, descripcion: '', activo: true };

function aFormValues(ejercicio: EjercicioRowDTO): FormValues {
  return {
    nombre: ejercicio.nombre,
    grupoMuscular: ejercicio.grupoMuscular,
    equipamiento: ejercicio.equipamiento,
    descripcion: ejercicio.descripcion ?? '',
    activo: ejercicio.activo,
  };
}

/** Alta (sin `id`) o modificacion. En modificacion el form se monta recien con el ejercicio cargado. */
export function EjercicioForm({ id }: { id?: number }) {
  const query = useQuery({
    queryKey: queryKeys.ejercicios.detail(id ?? 0),
    queryFn: () => EjercicioService.GetById(id as number),
    enabled: id !== undefined,
  });

  if (id === undefined) return <EjercicioFormEditor initial={INITIAL} />;

  if (!query.data) {
    const noExiste = query.error instanceof HttpError && query.error.status === 404;
    return (
      <BaseLayout
        title="Modificar Ejercicio"
        icon={IconBarbell}
        loading={query.isLoading}
        skeleton={<FormSkeleton campos={[{ base: 12, sm: 6 }, { base: 12, sm: 6 }, { base: 12, sm: 6 }, { base: 12, sm: 6 }]} textarea />}
        error={query.isError ? (noExiste ? "El ejercicio no existe." : "No se pudo cargar el ejercicio.") : undefined}
      />
    );
  }

  return <EjercicioFormEditor id={id} initial={aFormValues(query.data)} />;
}

function EjercicioFormEditor({ id, initial }: { id?: number; initial: FormValues }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const navegacion = useNavegacion();
  const esEdicion = id !== undefined;

  const form = useForm<FormValues>({
    initialValues: initial,
    validate: {
      nombre: (nombre) => (nombre.trim() ? null : REQUERIDO),
      grupoMuscular: (grupo) => (grupo ? null : REQUERIDO),
      equipamiento: (equipamiento) => (equipamiento ? null : REQUERIDO),
    },
  });

  // unaVez: al guardar navega a la ficha; hasta que cambia la pagina no se puede volver a enviar.
  const mutation = useMutacionUnica({
    unaVez: true,
    mutationFn: (ejercicio: EjercicioRequestDTO) =>
      esEdicion ? EjercicioService.Update(id, ejercicio) : EjercicioService.Create(ejercicio),
    onSuccess: (ejercicio) => {
      marcarDesactualizadas(queryClient, [queryKeys.ejercicios.all()]);
      queryClient.setQueryData(queryKeys.ejercicios.detail(ejercicio.id), ejercicio);
      notifySuccess(esEdicion ? 'Ejercicio modificado.' : 'Ejercicio creado.');
      router.replace(Routes.EjercicioVer(ejercicio.id));
    },
    onError: (error) => notifyError(error),
  });

  return (
    <ABMLayout
      title={esEdicion ? "Modificar Ejercicio" : "Nuevo Ejercicio"}
      icon={IconBarbell}
      onSubmit={form.onSubmit((values) =>
        mutation.mutate({
          nombre: values.nombre.trim(),
          grupoMuscular: values.grupoMuscular as GrupoMuscular,
          equipamiento: values.equipamiento as Equipamiento,
          descripcion: values.descripcion.trim() || null,
          activo: values.activo,
        })
      )}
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
          <TextInput label="Nombre" withAsterisk data-autofocus {...form.getInputProps('nombre')} />
        </GridCol>
        <GridCol span={{ base: 12, sm: 6 }}>
          <SwitchActivo
            ayuda="Inactivo: deja de ofrecerse para armar rutinas"
            {...form.getInputProps('activo', { type: 'checkbox' })}
          />
        </GridCol>
        <GridCol span={{ base: 12, sm: 6 }}>
          <Select label="Grupo muscular" withAsterisk data={GRUPOS_MUSCULARES} searchable {...form.getInputProps('grupoMuscular')} />
        </GridCol>
        <GridCol span={{ base: 12, sm: 6 }}>
          <Select label="Equipamiento" withAsterisk data={EQUIPAMIENTOS} searchable {...form.getInputProps('equipamiento')} />
        </GridCol>
        <GridCol span={12}>
          <Textarea
            label="Descripción"
            placeholder="Cómo se ejecuta, indicaciones técnicas, etc."
            autosize
            minRows={3}
            maxLength={2000}
            {...form.getInputProps('descripcion')}
          />
        </GridCol>
      </Grid>
    </ABMLayout>
  );
}
