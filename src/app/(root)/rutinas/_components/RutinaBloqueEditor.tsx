'use client';

import { EjercicioSelect } from "@/components/Selects/EjercicioSelect";
import { BLOQUES_RUTINA, COLOR_BLOQUE } from "@/types/Rutina";
import { ActionIcon, Badge, Box, Button, Collapse, Grid, GridCol, Group, NumberInput, Paper, Stack, Text, TextInput, ThemeIcon, Tooltip, UnstyledButton } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { IconArrowDown, IconArrowUp, IconChevronDown, IconLink, IconPlayerPlay, IconPlus, IconTrash, IconUnlink } from "@tabler/icons-react";
import { Fragment, useState, type CSSProperties } from "react";
import {
  etiquetarSuperseries,
  moverEjercicio,
  nuevoEjercicio,
  quitarEjercicio,
  type BloqueFormValues,
  type EjercicioFormValues,
  type RutinaFormValues,
} from "./rutinaFormValues";

const BORDE = '1px solid var(--app-border-soft)';

interface RutinaBloqueEditorProps {
  form: UseFormReturnType<RutinaFormValues>;
  /** Ruta del bloque en el form: `semanas.0.dias.1.bloques.2`. */
  path: string;
  bloque: BloqueFormValues;
  numero: number;
}

/** Un bloque del dia (Activacion, Traccion...) con su lista de ejercicios y superseries. */
export function RutinaBloqueEditor({ form, path, bloque, numero }: RutinaBloqueEditorProps) {
  const config = BLOQUES_RUTINA.find((b) => b.value === bloque.bloque);
  const color = COLOR_BLOQUE[bloque.bloque];
  const pathEjercicios = `${path}.ejercicios`;
  const ejercicios = bloque.ejercicios;
  const etiquetas = etiquetarSuperseries(ejercicios);

  // Arranca desplegado. Si aparecen errores de validacion en el bloque, se despliega solo
  // para que se vean (se ajusta durante el render, al cambiar `tieneErrores`).
  const [abierto, setAbierto] = useState(true);
  const prefijoErrores = `${path}.`;
  const tieneErrores = Object.keys(form.errors).some((campo) => campo.startsWith(prefijoErrores));
  const [teniaErrores, setTeniaErrores] = useState(tieneErrores);
  if (tieneErrores !== teniaErrores) {
    setTeniaErrores(tieneErrores);
    if (tieneErrores) setAbierto(true);
  }
  const alternar = () => setAbierto((actual) => !actual);

  const agregar = () => {
    form.insertListItem(pathEjercicios, nuevoEjercicio());
    setAbierto(true);
  };

  // Se mueve o quita con reorderListItem/removeListItem porque, ademas de la lista,
  // corren los errores de validacion a los nuevos indices (reemplazar la lista entera con
  // setFieldValue los dejaba en el ejercicio equivocado). Despues se aplican solo las
  // marcas de superserie recalculadas.
  const aplicarMarcas = (lista: EjercicioFormValues[]) =>
    lista.forEach((ejercicio, indice) =>
      form.setFieldValue(`${pathEjercicios}.${indice}.unidoAlAnterior`, ejercicio.unidoAlAnterior),
    );

  const mover = (desde: number, hasta: number) => {
    const resultado = moverEjercicio(ejercicios, desde, hasta);
    form.reorderListItem(pathEjercicios, { from: desde, to: hasta });
    aplicarMarcas(resultado);
  };

  const quitar = (indice: number) => {
    const resultado = quitarEjercicio(ejercicios, indice);
    form.removeListItem(pathEjercicios, indice);
    aplicarMarcas(resultado);
  };

  /** Los ejercicios de una superserie llevan una linea de color a la izquierda, para verlos como grupo. */
  const estiloGrupo = (enSuperserie: boolean): CSSProperties | undefined =>
    enSuperserie
      ? { borderLeft: `3px solid var(--mantine-color-${color}-5)`, backgroundColor: `var(--mantine-color-${color}-light)` }
      : undefined;

  return (
    <Paper withBorder radius="md" style={{ overflow: 'hidden', borderColor: tieneErrores ? 'var(--mantine-color-error)' : 'var(--app-border)' }}>
      <Group
        justify="space-between"
        wrap="nowrap"
        px="md"
        py="sm"
        style={{ backgroundColor: 'var(--app-table-header-bg)', borderBottom: abierto ? BORDE : undefined }}
      >
        <UnstyledButton onClick={alternar} aria-expanded={abierto} style={{ flex: 1, minWidth: 0 }}>
          <Group gap="sm" wrap="nowrap">
            <ThemeIcon variant="light" color={color} radius="md" size={36}>
              <Text size="sm" fw={800}>{numero}</Text>
            </ThemeIcon>
            <div style={{ minWidth: 0 }}>
              <Group gap="xs">
                <Text size="sm" fw={700} c="var(--app-text-strong)">{config?.label ?? bloque.bloque}</Text>
                {ejercicios.length > 0 ? <Badge size="sm" color="gray">{ejercicios.length}</Badge> : null}
              </Group>
              {config?.detalle ? <Text size="xs" c="var(--app-text-muted)">{config.detalle}</Text> : null}
            </div>
          </Group>
        </UnstyledButton>
        <Group gap="xs" wrap="nowrap">
          {/* En el telefono, solo el icono: deja lugar para la cantidad junto al nombre del bloque. */}
          <Button size="xs" variant="default" leftSection={<IconPlus size={14} />} onClick={agregar} visibleFrom="sm">
            Agregar ejercicio
          </Button>
          <Tooltip label="Agregar ejercicio">
            <ActionIcon variant="default" size="lg" aria-label="Agregar ejercicio" onClick={agregar} hiddenFrom="sm">
              <IconPlus size={20} />
            </ActionIcon>
          </Tooltip>
          <ActionIcon variant="subtle" color="gray" aria-label={abierto ? 'Contraer bloque' : 'Desplegar bloque'} onClick={alternar}>
            <IconChevronDown size={18} style={{ transform: abierto ? 'rotate(180deg)' : undefined, transition: 'transform 150ms ease' }} />
          </ActionIcon>
        </Group>
      </Group>

      <Collapse expanded={abierto}>
        {ejercicios.length === 0 ? (
          <UnstyledButton onClick={agregar} w="100%" py="lg" c="var(--app-text-subtle)">
            <Stack align="center" gap={6}>
              <IconPlus size={18} />
              <Text size="xs" fw={600}>Todavía no hay ejercicios en este bloque</Text>
            </Stack>
          </UnstyledButton>
        ) : (
          ejercicios.map((ejercicio, indice) => {
            const p = `${pathEjercicios}.${indice}`;
            const etiqueta = etiquetas[indice];
            // El separador queda dentro del grupo cuando une a dos ejercicios de la misma superserie.
            const unido = indice > 0 && ejercicio.unidoAlAnterior;

            return (
              <Fragment key={ejercicio.clave}>
                {indice > 0 ? (
                  <Group justify="center" py={4} style={{ borderTop: BORDE, ...estiloGrupo(unido) }}>
                    <Button
                      size="compact-xs"
                      variant={unido ? 'light' : 'subtle'}
                      color={unido ? color : 'gray'}
                      leftSection={unido ? <IconUnlink size={14} /> : <IconLink size={14} />}
                      onClick={() => form.setFieldValue(`${p}.unidoAlAnterior`, !unido)}
                    >
                      {unido ? 'Separar' : 'Unir en superserie'}
                    </Button>
                  </Group>
                ) : null}

                <Box p="md" style={estiloGrupo(etiqueta !== null)}>
                  <Group justify="space-between" mb="xs">
                    <Group gap="xs">
                      {etiqueta ? (
                        <>
                          <Badge color={color} variant="filled">{etiqueta.letra}{etiqueta.posicion}</Badge>
                          {etiqueta.posicion === 1 ? (
                            <Text size="xs" fw={700} c="var(--app-text-muted)">
                              {etiqueta.cantidad === 2 ? 'SUPERSERIE' : etiqueta.cantidad === 3 ? 'TRISERIE' : 'CIRCUITO'} {etiqueta.letra}
                            </Text>
                          ) : null}
                        </>
                      ) : (
                        <Text size="xs" fw={700} c="var(--app-text-subtle)">EJERCICIO {indice + 1}</Text>
                      )}
                    </Group>
                    <Group gap={2}>
                      <Tooltip label="Subir">
                        <ActionIcon variant="subtle" color="gray" aria-label="Subir" disabled={indice === 0} onClick={() => mover(indice, indice - 1)}>
                          <IconArrowUp size={16} />
                        </ActionIcon>
                      </Tooltip>
                      <Tooltip label="Bajar">
                        <ActionIcon
                          variant="subtle"
                          color="gray"
                          aria-label="Bajar"
                          disabled={indice === ejercicios.length - 1}
                          onClick={() => mover(indice, indice + 1)}
                        >
                          <IconArrowDown size={16} />
                        </ActionIcon>
                      </Tooltip>
                      <Tooltip label="Quitar ejercicio">
                        <ActionIcon variant="subtle" color="red" aria-label="Quitar ejercicio" onClick={() => quitar(indice)}>
                          <IconTrash size={16} />
                        </ActionIcon>
                      </Tooltip>
                    </Group>
                  </Group>

                  <Grid>
                    <GridCol span={{ base: 12, lg: 6 }}>
                      <EjercicioSelect
                        label="Ejercicio"
                        withAsterisk
                        value={ejercicio.ejercicioId}
                        nombre={ejercicio.ejercicioNombre}
                        error={form.errors[`${p}.ejercicioId`]}
                        onChange={(elegido) => {
                          form.setFieldValue(`${p}.ejercicioId`, elegido?.id ?? null);
                          form.setFieldValue(`${p}.ejercicioNombre`, elegido?.nombre ?? '');
                        }}
                      />
                    </GridCol>
                    <GridCol span={{ base: 4, lg: 2 }}>
                      <NumberInput label="Series" min={1} max={99} allowDecimal={false} hideControls {...form.getInputProps(`${p}.series`)} />
                    </GridCol>
                    <GridCol span={{ base: 4, lg: 2 }}>
                      <TextInput label="Repeticiones" placeholder="15" {...form.getInputProps(`${p}.repeticiones`)} />
                    </GridCol>
                    <GridCol span={{ base: 4, lg: 2 }}>
                      <TextInput label="Carga" placeholder="5 kg, 3 lds..." {...form.getInputProps(`${p}.carga`)} />
                    </GridCol>
                    <GridCol span={{ base: 12, sm: 6 }}>
                      <TextInput label="Notas" placeholder="Descanso, tempo, variante..." {...form.getInputProps(`${p}.notas`)} />
                    </GridCol>
                    <GridCol span={{ base: 12, sm: 6 }}>
                      <TextInput
                        label="Video explicativo"
                        placeholder="Pegá el enlace al video de técnica"
                        type="url"
                        leftSection={<IconPlayerPlay size={15} />}
                        {...form.getInputProps(`${p}.videoUrl`)}
                      />
                    </GridCol>
                  </Grid>
                </Box>
              </Fragment>
            );
          })
        )}
      </Collapse>
    </Paper>
  );
}
