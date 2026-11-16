'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { FormSkeleton, SeccionesSkeleton } from "@/components/Layouts/Skeletons";
import { AlumnoSelect } from "@/components/Selects/AlumnoSelect";
import { Routes } from "@/config/routes";
import { HttpError } from "@/lib/apiFetch";
import { notifyError, notifySuccess, notifyWarning } from "@/lib/notify";
import { marcarDesactualizadas } from "@/lib/queryCache";
import { queryKeys } from "@/lib/queryKeys";
import { RutinaService } from "@/services/RutinaService";
import type { AlumnoRowDTO } from "@/types/Alumno";
import type { RutinaRequestDTO } from "@/types/Rutina";
import { Accordion, Button, Card, Grid, GridCol, TextInput } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useForm, type FormErrors } from "@mantine/form";
import { IconCalendarEvent, IconClipboardList, IconDeviceFloppy, IconFileExport, IconPlus, IconX } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMutacionUnica } from "@/lib/useMutacionUnica";
import { useNavegacion } from "@/lib/useNavegacion";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { RutinaSemanaPanel } from "./RutinaSemanaPanel";
import { useExportarRutinaPdf } from "./useExportarRutinaPdf";
import { aFormValues, aRequest, contarEjerciciosSemana, copiarSemana, nuevaSemana, validarRutina, valoresIniciales, type RutinaFormValues } from "./rutinaFormValues";

/** Los errores de los ejercicios pueden estar en una solapa o semana cerrada: se avisa aparte. */
function avisarErroresOcultos(errores: FormErrors) {
  if (Object.keys(errores).some((campo) => campo.startsWith('semanas.'))) {
    notifyWarning('Hay ejercicios con datos incompletos o inválidos. Revisá las semanas y los días.');
  }
}

/**
 * Alta (sin `id`) o modificacion de rutinas. En modificacion el form se monta recien con la
 * rutina cargada. "Guardar" la guarda en la API; "Exportar" valida y descarga el PDF para
 * el alumno con lo que hay en pantalla, sin guardar.
 */
export function RutinaForm({ id }: { id?: number }) {
  const query = useQuery({
    queryKey: queryKeys.rutinas.detail(id ?? 0),
    queryFn: () => RutinaService.GetById(id as number),
    enabled: id !== undefined,
  });

  if (id === undefined) return <RutinaFormEditor initial={valoresIniciales()} />;

  if (!query.data) {
    const noExiste = query.error instanceof HttpError && query.error.status === 404;
    return (
      <BaseLayout
        title="Modificar rutina"
        icon={IconClipboardList}
        loading={query.isLoading}
        skeleton={<><FormSkeleton campos={[{ base: 12, sm: 6 }, { base: 12, sm: 6 }, { base: 12, sm: 4 }, { base: 12, sm: 8 }]} /><SeccionesSkeleton cantidad={4} /></>}
        error={query.isError ? (noExiste ? "La rutina no existe." : "No se pudo cargar la rutina.") : undefined}
      />
    );
  }

  return <RutinaFormEditor id={id} initial={aFormValues(query.data)} />;
}

function RutinaFormEditor({ id, initial }: { id?: number; initial: RutinaFormValues }) {
  const router = useRouter();
  const navegacion = useNavegacion();
  const queryClient = useQueryClient();
  const esEdicion = id !== undefined;
  const { exportar: descargarPdf, exportando } = useExportarRutinaPdf();

  const form = useForm<RutinaFormValues>({
    initialValues: initial,
    validate: validarRutina,
  });

  // unaVez: al guardar navega a la ficha; hasta que cambia la pagina no se puede volver a enviar.
  const mutation = useMutacionUnica({
    unaVez: true,
    mutationFn: (rutina: RutinaRequestDTO) => (esEdicion ? RutinaService.Update(id, rutina) : RutinaService.Create(rutina)),
    onSuccess: (rutina) => {
      marcarDesactualizadas(queryClient, [queryKeys.rutinas.all()]);
      queryClient.setQueryData(queryKeys.rutinas.detail(rutina.id), rutina);
      notifySuccess(esEdicion ? 'Rutina modificada.' : 'Rutina creada.');
      router.replace(Routes.RutinaVer(rutina.id));
    },
    onError: (error) => notifyError(error),
  });

  const exportar = () => {
    const resultado = form.validate();
    if (resultado.hasErrors) {
      avisarErroresOcultos(resultado.errors);
      return;
    }
    const rutina = aRequest(form.getValues());
    // El form solo tiene el id del alumno: el nombre sale del catalogo que ya cargo el combo.
    const alumno = queryClient
      .getQueryData<AlumnoRowDTO[]>(queryKeys.alumnos.catalogo())
      ?.find((a) => a.id === rutina.alumnoId);
    void descargarPdf({ ...rutina, alumno: alumno ? `${alumno.apellido}, ${alumno.nombre}` : '' });
  };

  // Semanas desplegadas: arranca abierta la primera.
  const [abiertas, setAbiertas] = useState<string[]>(() => [form.values.semanas[0].clave]);
  const semanas = form.values.semanas;

  const agregarSemana = () => {
    const semana = nuevaSemana();
    form.insertListItem('semanas', semana);
    setAbiertas((actuales) => [...actuales, semana.clave]);
  };

  const copiarAnterior = (indice: number) => {
    const actual = semanas[indice];
    if (contarEjerciciosSemana(actual) > 0 && !window.confirm(`La semana ${indice + 1} ya tiene ejercicios. ¿Reemplazarlos por los de la semana ${indice}?`)) {
      return;
    }
    form.setFieldValue(`semanas.${indice}`, copiarSemana(semanas[indice - 1], actual.clave));
    // setFieldValue solo borra el error de la ruta exacta: se limpian los de los ejercicios reemplazados.
    const prefijo = `semanas.${indice}.`;
    form.setErrors(Object.fromEntries(Object.entries(form.errors).filter(([campo]) => !campo.startsWith(prefijo))));
  };

  const eliminarSemana = (indice: number) => {
    const actual = semanas[indice];
    if (contarEjerciciosSemana(actual) > 0 && !window.confirm(`¿Eliminar la semana ${indice + 1} con sus ejercicios?`)) {
      return;
    }
    form.removeListItem('semanas', indice);
    setAbiertas((claves) => claves.filter((clave) => clave !== actual.clave));
  };

  return (
    // noValidate: valida @mantine/form. La validacion nativa del navegador (ej. el input
    // type="url" del video) frenaba el submit sin aviso cuando el campo invalido estaba en
    // una solapa o semana oculta, porque el navegador no puede mostrar el globo de error ahi.
    <form
      noValidate
      onSubmit={form.onSubmit((values) => mutation.mutate(aRequest(values)), avisarErroresOcultos)}
    >
      <BaseLayout
        title={esEdicion ? "Modificar rutina" : "Nueva rutina"}
        icon={IconClipboardList}
        buttons={
          <>
            <Button variant="default" leftSection={<IconX size={16} />} type="button" onClick={navegacion.back}>
              Cancelar
            </Button>
            <Button variant="default" leftSection={<IconFileExport size={16} />} type="button" onClick={exportar} loading={exportando}>
              Exportar
            </Button>
            <Button leftSection={<IconDeviceFloppy size={16} />} type="submit" loading={mutation.isPending || mutation.isSuccess}>
              Guardar
            </Button>
          </>
        }
      >
        <Card>
          <Grid>
            <GridCol span={{ base: 12, sm: 6 }}>
              <TextInput label="Nombre de la rutina" placeholder="Mes 1 · Fuerza inicial" withAsterisk data-autofocus {...form.getInputProps('nombre')} />
            </GridCol>
            <GridCol span={{ base: 12, sm: 6 }}>
              <AlumnoSelect label="Alumno" placeholder="Buscá por nombre, apellido o documento" soloActivos withAsterisk {...form.getInputProps('alumnoId')} />
            </GridCol>
            <GridCol span={{ base: 12, sm: 4 }}>
              <DateInput
                label="Fecha de inicio"
                valueFormat="DD/MM/YYYY"
                leftSection={<IconCalendarEvent size={16} />}
                withAsterisk
                {...form.getInputProps('fechaInicio')}
              />
            </GridCol>
            <GridCol span={{ base: 12, sm: 8 }}>
              <TextInput label="Objetivo" placeholder="Ganancia de masa muscular, resistencia..." {...form.getInputProps('objetivo')} />
            </GridCol>
          </Grid>
        </Card>

        <Accordion
          multiple
          variant="separated"
          value={abiertas}
          onChange={setAbiertas}
          styles={{
            item: {
              backgroundColor: 'var(--app-surface)',
              border: '1px solid var(--app-border)',
              borderRadius: 'var(--mantine-radius-lg)',
              boxShadow: 'var(--mantine-shadow-xs)',
            },
          }}
        >
          {semanas.map((semana, indice) => (
            <RutinaSemanaPanel
              key={semana.clave}
              form={form}
              semana={semana}
              indice={indice}
              totalSemanas={semanas.length}
              onCopiarAnterior={() => copiarAnterior(indice)}
              onEliminar={() => eliminarSemana(indice)}
            />
          ))}
        </Accordion>

        <Button variant="default" leftSection={<IconPlus size={16} />} onClick={agregarSemana} style={{ alignSelf: 'flex-start' }}>
          Agregar semana
        </Button>
      </BaseLayout>
    </form>
  );
}
