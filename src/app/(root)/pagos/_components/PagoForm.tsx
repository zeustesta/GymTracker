'use client';

import { LabelConAyuda } from "@/components/Forms/LabelConAyuda";
import { ABMLayout } from "@/components/Layouts/ABMLayout";
import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { FormSkeleton } from "@/components/Layouts/Skeletons";
import { AlumnoSelect } from "@/components/Selects/AlumnoSelect";
import { PlanSelect } from "@/components/Selects/PlanSelect";
import { Routes } from "@/config/routes";
import { HttpError } from "@/lib/apiFetch";
import { formatFecha } from "@/lib/formato";
import { notifyError, notifySuccess } from "@/lib/notify";
import { puedeAnularPagos, puedeGestionarPagos } from "@/lib/permisos";
import { marcarDesactualizadas } from "@/lib/queryCache";
import { queryKeys } from "@/lib/queryKeys";
import { FORMATO_INVALIDO, REQUERIDO } from "@/lib/validationMessages";
import { PagoService } from "@/services/PagoService";
import { MEDIO_PAGO_DEFAULT, MEDIOS_PAGO, type MedioPago, type PagoRequestDTO, type PagoRowDTO } from "@/types/Pago";
import { Alert, Button, Grid, GridCol, NumberInput, Select, Text } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { IconCalendarEvent, IconCash, IconDeviceFloppy, IconX } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMutacionUnica } from "@/lib/useMutacionUnica";
import { useNavegacion } from "@/lib/useNavegacion";
import dayjs from "dayjs";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface FormValues {
  alumnoId: string | null;
  planId: string | null;
  monto: number | string;
  fechaPago: string | null;
  medio: MedioPago;
}

function hoyIso(): string {
  return dayjs().format('YYYY-MM-DD');
}

function aFormValues(pago: PagoRowDTO): FormValues {
  return {
    alumnoId: String(pago.alumnoId),
    planId: String(pago.planId),
    monto: pago.monto,
    fechaPago: pago.fechaPago,
    medio: (MEDIOS_PAGO.some((m) => m.value === pago.medio) ? pago.medio : MEDIO_PAGO_DEFAULT) as MedioPago,
  };
}

/** Alta (sin `id`, opcionalmente con el alumno elegido) o modificacion. */
export function PagoForm({ id, alumnoId }: { id?: number; alumnoId?: number }) {
  const { data: session, status } = useSession();

  const query = useQuery({
    queryKey: queryKeys.pagos.detail(id ?? 0),
    queryFn: () => PagoService.GetById(id as number),
    enabled: id !== undefined,
  });

  const titulo = id === undefined ? "Nuevo pago" : "Modificar pago";

  if (status !== 'loading' && !puedeGestionarPagos(session?.user?.rol)) {
    return <BaseLayout title={titulo} icon={IconCash} error="No tenés permisos para registrar o modificar pagos." />;
  }

  if (id === undefined) {
    return (
      <PagoFormEditor
        initial={{
          alumnoId: alumnoId ? String(alumnoId) : null,
          planId: null,
          monto: '',
          fechaPago: hoyIso(),
          medio: MEDIO_PAGO_DEFAULT,
        }}
      />
    );
  }

  if (!query.data) {
    const noExiste = query.error instanceof HttpError && query.error.status === 404;
    return (
      <BaseLayout
        title={titulo}
        icon={IconCash}
        loading={query.isLoading}
        skeleton={<FormSkeleton campos={[{ base: 12, sm: 8 }, { base: 12, sm: 4 }, { base: 12, sm: 4 }, { base: 12, sm: 4 }, { base: 12, sm: 4 }]} />}
        error={query.isError ? (noExiste ? "El pago no existe." : "No se pudo cargar el pago.") : undefined}
      />
    );
  }

  if (query.data.anulado) {
    return <BaseLayout title={titulo} icon={IconCash} error="El pago está anulado: no se puede modificar." />;
  }

  return <PagoFormEditor pago={query.data} initial={aFormValues(query.data)} />;
}

function PagoFormEditor({ pago, initial }: { pago?: PagoRowDTO; initial: FormValues }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const navegacion = useNavegacion();
  const esEdicion = pago !== undefined;
  // Quien no puede anular (el Profesor) tiene que pedirselo a un administrador.
  const { data: session } = useSession();
  const anular = puedeAnularPagos(session?.user?.rol) ? 'anulalo' : 'pedile a un administrador que lo anule';
  // Cambiar la fecha recalcula el periodo: solo en el ultimo pago vigente del alumno.
  const fechaEditable = !esEdicion || pago.esUltimo;

  const form = useForm<FormValues>({
    initialValues: initial,
    validate: {
      alumnoId: (valor) => (valor ? null : REQUERIDO),
      planId: (valor) => (valor ? null : REQUERIDO),
      monto: (monto) => {
        if (monto === '') return REQUERIDO;
        return Number(monto) > 0 ? null : FORMATO_INVALIDO;
      },
      fechaPago: (valor) => (valor ? null : REQUERIDO),
      medio: (valor) => (valor ? null : REQUERIDO),
    },
  });

  const { alumnoId, fechaPago } = form.values;

  const pedirSugerencia = (params: { alumnoId: number; fechaPago?: string | null; planId?: number | null }) =>
    queryClient.fetchQuery({
      queryKey: queryKeys.pagos.sugerencia({ ...params, pagoId: pago?.id }),
      queryFn: () => PagoService.GetSugerencia({ ...params, pagoId: pago?.id }),
    });

  /** Al elegir alumno (alta): precarga su plan y el precio vigente. */
  const precargarAlumno = async (id: string | null) => {
    if (!id) return;
    try {
      const sugerencia = await pedirSugerencia({ alumnoId: Number(id), fechaPago: form.getValues().fechaPago });
      form.setFieldValue('planId', sugerencia.planId ? String(sugerencia.planId) : null);
      form.setFieldValue('monto', sugerencia.monto ?? '');
    } catch (error) {
      notifyError(error);
    }
  };

  /** Al cambiar el plan (alta): precarga su precio. */
  const precargarPlan = async (planId: string | null) => {
    const actual = form.getValues().alumnoId;
    if (!planId || !actual) return;
    try {
      const sugerencia = await pedirSugerencia({ alumnoId: Number(actual), fechaPago: form.getValues().fechaPago, planId: Number(planId) });
      form.setFieldValue('monto', sugerencia.monto ?? '');
    } catch (error) {
      notifyError(error);
    }
  };

  // Alta desde la grilla de Alumnos o Vencimientos: el alumno ya viene elegido.
  useEffect(() => {
    if (!esEdicion && initial.alumnoId) void precargarAlumno(initial.alumnoId);
    // Solo al montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Periodo que cubriria el pago, para mostrarlo antes de guardar.
  const sugerencia = useQuery({
    queryKey: queryKeys.pagos.sugerencia({ alumnoId: Number(alumnoId), fechaPago, pagoId: pago?.id }),
    queryFn: () => PagoService.GetSugerencia({ alumnoId: Number(alumnoId), fechaPago, pagoId: pago?.id }),
    enabled: !!alumnoId && !!fechaPago,
  });

  const fechaSinCambios = esEdicion && fechaPago === pago.fechaPago;
  const periodo = fechaSinCambios
    ? { desde: pago.periodoDesde, hasta: pago.periodoHasta }
    : sugerencia.data
      ? { desde: sugerencia.data.periodoDesde, hasta: sugerencia.data.periodoHasta }
      : null;

  // unaVez: al guardar navega a la ficha; hasta que cambia la pagina no se puede volver a enviar.
  const mutation = useMutacionUnica({
    unaVez: true,
    mutationFn: (values: FormValues) => {
      const request: PagoRequestDTO = {
        alumnoId: Number(values.alumnoId),
        planId: Number(values.planId),
        monto: Number(values.monto),
        fechaPago: values.fechaPago as string,
        medio: values.medio,
      };
      return esEdicion ? PagoService.Update(pago.id, request) : PagoService.Create(request);
    },
    onSuccess: (guardado) => {
      // Un pago cambia la grilla de pagos, los vencimientos y los totales del inicio.
      marcarDesactualizadas(queryClient, [queryKeys.pagos.all(), queryKeys.vencimientos.all(), queryKeys.alumnos.all()]);
      notifySuccess(esEdicion ? 'Pago modificado.' : 'Pago registrado.');
      queryClient.setQueryData(queryKeys.pagos.detail(guardado.id), guardado);
      router.replace(Routes.PagoVer(guardado.id));
    },
    onError: (error) => notifyError(error),
  });

  const alumnoInactivo = !esEdicion && sugerencia.data?.alumnoActivo === false;

  return (
    <ABMLayout
      title={esEdicion ? "Modificar pago" : "Nuevo pago"}
      icon={IconCash}
      onSubmit={form.onSubmit((values) => mutation.mutate(values))}
      buttons={
        <>
          <Button variant="default" leftSection={<IconX size={16} />} type="button" onClick={navegacion.back}>
            Cancelar
          </Button>
          <Button leftSection={<IconDeviceFloppy size={16} />} type="submit" loading={mutation.isPending || mutation.isSuccess} disabled={alumnoInactivo}>
            Guardar
          </Button>
        </>
      }
    >
      <Grid>
        <GridCol span={{ base: 12, sm: 8 }}>
          <AlumnoSelect
            label={
              <LabelConAyuda
                label="Alumno"
                ayuda={esEdicion ? `No se puede cambiar: si el pago es de otro alumno, ${anular} y cargalo de nuevo` : undefined}
              />
            }
            placeholder="Buscá por nombre, apellido o documento"
            soloActivos
            withAsterisk
            disabled={esEdicion}
            data-autofocus={!esEdicion || undefined}
            {...form.getInputProps('alumnoId')}
            onChange={(value) => {
              form.setFieldValue('alumnoId', value);
              void precargarAlumno(value);
            }}
          />
        </GridCol>
        <GridCol span={{ base: 12, sm: 4 }}>
          <DateInput
            label={
              <LabelConAyuda
                label="Fecha de pago"
                ayuda={fechaEditable ? undefined : "Solo se puede cambiar en el último pago del alumno"}
              />
            }
            valueFormat="DD/MM/YYYY"
            maxDate={hoyIso()}
            leftSection={<IconCalendarEvent size={16} />}
            withAsterisk
            disabled={!fechaEditable}
            {...form.getInputProps('fechaPago')}
          />
        </GridCol>
        <GridCol span={{ base: 12, sm: 4 }}>
          <PlanSelect
            label={
              <LabelConAyuda
                label="Plan"
                ayuda={esEdicion ? `No se puede cambiar: si corresponde otro plan, ${anular} y cargalo de nuevo` : "Se completa con el plan del alumno"}
              />
            }
            placeholder="Elegí un plan"
            withAsterisk
            disabled={esEdicion}
            asignando={{ planActualId: initial.planId }}
            {...form.getInputProps('planId')}
            onChange={(value) => {
              form.setFieldValue('planId', value);
              void precargarPlan(value);
            }}
          />
        </GridCol>
        <GridCol span={{ base: 12, sm: 4 }}>
          <NumberInput
            label={<LabelConAyuda label="Monto" ayuda="Se completa con el precio vigente del plan; podés cambiarlo (por ejemplo, por un descuento)" />}
            withAsterisk
            prefix="$ "
            min={0}
            decimalScale={2}
            thousandSeparator="."
            decimalSeparator=","
            hideControls
            {...form.getInputProps('monto')}
          />
        </GridCol>
        <GridCol span={{ base: 12, sm: 4 }}>
          <Select
            label="Medio de pago"
            data={MEDIOS_PAGO.map((m) => ({ value: m.value, label: m.label }))}
            allowDeselect={false}
            withAsterisk
            {...form.getInputProps('medio')}
          />
        </GridCol>
      </Grid>

      {alumnoInactivo ? (
        <Alert color="red" variant="light">
          El alumno está inactivo: activalo antes de registrarle un pago.
        </Alert>
      ) : periodo ? (
        <Alert color="blue" variant="light" icon={<IconCalendarEvent size={18} />}>
          <Text size="sm">
            Cubre del <b>{formatFecha(periodo.desde)}</b> al <b>{formatFecha(periodo.hasta)}</b> (vence el {formatFecha(periodo.hasta)}).
          </Text>
          {!fechaSinCambios && sugerencia.data?.venceAnterior && sugerencia.data.venceAnterior > (fechaPago ?? '') ? (
            <Text size="xs" c="dimmed" mt={4}>
              Paga antes de que venza su cuota anterior ({formatFecha(sugerencia.data.venceAnterior)}): el período nuevo arranca ese día.
            </Text>
          ) : null}
        </Alert>
      ) : null}
    </ABMLayout>
  );
}
