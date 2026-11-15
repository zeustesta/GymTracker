'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { AlumnoSelect } from "@/components/Selects/AlumnoSelect";
import { notifyWarning } from "@/lib/notify";
import type { RutinaRequestDTO } from "@/types/Rutina";
import { Accordion, Button, Card, Grid, GridCol, TextInput } from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { IconCalendarEvent, IconClipboardList, IconFileExport, IconPlus, IconX } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ExportarRutinaModal } from "./ExportarRutinaModal";
import { RutinaSemanaPanel } from "./RutinaSemanaPanel";
import { aRequest, contarEjerciciosSemana, copiarSemana, nuevaSemana, validarRutina, valoresIniciales, type RutinaFormValues } from "./rutinaFormValues";

/**
 * BOCETO del alta de rutinas: todo queda en el estado de la pagina, no se guarda nada.
 * "Exportar" valida y muestra el DTO que se generaria.
 */
export function RutinaForm() {
  const router = useRouter();
  const [exportando, setExportando] = useState<RutinaRequestDTO | null>(null);

  const form = useForm<RutinaFormValues>({
    initialValues: valoresIniciales(),
    validate: validarRutina,
  });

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
      onSubmit={form.onSubmit(
        (values) => setExportando(aRequest(values)),
        (errores) => {
          if (Object.keys(errores).some((campo) => campo.startsWith('semanas.'))) {
            notifyWarning('Hay ejercicios sin elegir. Revisá las semanas y los días marcados.');
          }
        },
      )}
    >
      <BaseLayout
        title="Nueva rutina"
        icon={IconClipboardList}
        buttons={
          <>
            <Button variant="default" leftSection={<IconX size={16} />} type="button" onClick={() => router.back()}>
              Cancelar
            </Button>
            <Button leftSection={<IconFileExport size={16} />} type="submit">
              Exportar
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

      <ExportarRutinaModal rutina={exportando} onClose={() => setExportando(null)} />
    </form>
  );
}
