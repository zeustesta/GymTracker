'use client';

import { ABMLayout } from "@/components/Layouts/ABMLayout";
import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { FormSkeleton } from "@/components/Layouts/Skeletons";
import { Routes } from "@/config/routes";
import { HttpError } from "@/lib/apiFetch";
import { notifyError, notifySuccess } from "@/lib/notify";
import { marcarDesactualizadas } from "@/lib/queryCache";
import { queryKeys } from "@/lib/queryKeys";
import { FORMATO_INVALIDO, REQUERIDO } from "@/lib/validationMessages";
import { PlanService } from "@/services/PlanService";
import type { PlanRequestDTO, PlanRowDTO } from "@/types/Plan";
import { LabelConAyuda } from "@/components/Forms/LabelConAyuda";
import { SwitchActivo } from "@/components/Forms/SwitchActivo";
import { Button, Grid, GridCol, NumberInput, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconDeviceFloppy, IconListDetails, IconX } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMutacionUnica } from "@/lib/useMutacionUnica";
import { useNavegacion } from "@/lib/useNavegacion";
import { useRouter } from "next/navigation";

interface FormValues {
  nombre: string;
  precio: number | string;
  activo: boolean;
}

const INITIAL: FormValues = { nombre: '', precio: '', activo: true };

function aFormValues(plan: PlanRowDTO): FormValues {
  return {
    nombre: plan.nombre,
    precio: plan.precio ?? '',
    activo: plan.activo,
  };
}

/** Alta (sin `id`) o modificacion. En modificacion el form se monta recien con el plan cargado. */
export function PlanForm({ id }: { id?: number }) {
  const query = useQuery({
    queryKey: queryKeys.planes.detail(id ?? 0),
    queryFn: () => PlanService.GetById(id as number),
    enabled: id !== undefined,
  });

  if (id === undefined) return <PlanFormEditor initial={INITIAL} />;

  if (!query.data) {
    const noExiste = query.error instanceof HttpError && query.error.status === 404;
    return (
      <BaseLayout
        title="Modificar Plan"
        icon={IconListDetails}
        loading={query.isLoading}
        skeleton={<FormSkeleton campos={[{ base: 12, sm: 4 }, { base: 12, sm: 4 }, { base: 12, sm: 4 }]} />}
        error={query.isError ? (noExiste ? "El plan no existe." : "No se pudo cargar el plan.") : undefined}
      />
    );
  }

  return <PlanFormEditor id={id} initial={aFormValues(query.data)} />;
}

function PlanFormEditor({ id, initial }: { id?: number; initial: FormValues }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const navegacion = useNavegacion();
  const esEdicion = id !== undefined;

  const form = useForm<FormValues>({
    initialValues: initial,
    validate: {
      nombre: (nombre) => (nombre.trim() ? null : REQUERIDO),
      precio: (precio) => {
        if (precio === '') return REQUERIDO;
        return Number(precio) > 0 ? null : FORMATO_INVALIDO;
      },
    },
  });

  // unaVez: al guardar navega a la ficha; hasta que cambia la pagina no se puede volver a enviar.
  const mutation = useMutacionUnica({
    unaVez: true,
    mutationFn: (plan: PlanRequestDTO) =>
      esEdicion ? PlanService.Update(id, plan) : PlanService.Create(plan),
    onSuccess: (plan) => {
      // Alumnos y pagos muestran el nombre del plan.
      marcarDesactualizadas(queryClient, [queryKeys.planes.all(), queryKeys.alumnos.all(), queryKeys.pagos.all()]);
      queryClient.setQueryData(queryKeys.planes.detail(plan.id), plan);
      notifySuccess(esEdicion ? 'Plan modificado.' : 'Plan creado.');
      router.replace(Routes.PlanVer(plan.id));
    },
    onError: (error) => notifyError(error),
  });

  return (
    <ABMLayout
      title={esEdicion ? "Modificar Plan" : "Nuevo Plan"}
      icon={IconListDetails}
      onSubmit={form.onSubmit((values) =>
        mutation.mutate({ nombre: values.nombre.trim(), precio: Number(values.precio), activo: values.activo })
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
        <GridCol span={{ base: 12, sm: 4 }}>
          <TextInput label="Nombre" withAsterisk data-autofocus {...form.getInputProps('nombre')} />
        </GridCol>
        <GridCol span={{ base: 12, sm: 4 }}>
          <NumberInput
            label={<LabelConAyuda label="Precio" ayuda={esEdicion ? "Si cambia, rige desde hoy. Los pagos ya registrados no se tocan" : undefined} />}
            withAsterisk
            prefix="$ "
            min={0}
            decimalScale={2}
            thousandSeparator="."
            decimalSeparator=","
            hideControls
            {...form.getInputProps('precio')}
          />
        </GridCol>
        <GridCol span={{ base: 12, sm: 4 }}>
          <SwitchActivo
            ayuda="Inactivo: no se puede asignar a más alumnos"
            {...form.getInputProps('activo', { type: 'checkbox' })}
          />
        </GridCol>
      </Grid>
    </ABMLayout>
  );
}
