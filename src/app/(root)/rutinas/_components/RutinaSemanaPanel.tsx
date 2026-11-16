'use client';

import { DIAS_SEMANA } from "@/types/Rutina";
import { AccordionControl, AccordionItem, AccordionPanel, Badge, Button, Group, Stack, Tabs, TabsList, TabsPanel, TabsTab, Text, Textarea } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { IconCopy, IconTrash } from "@tabler/icons-react";
import { RutinaBloqueEditor } from "./RutinaBloqueEditor";
import { contarEjerciciosDia, contarEjerciciosSemana, type RutinaFormValues, type SemanaFormValues } from "./rutinaFormValues";

interface RutinaSemanaPanelProps {
  form: UseFormReturnType<RutinaFormValues>;
  semana: SemanaFormValues;
  indice: number;
  totalSemanas: number;
  onCopiarAnterior: () => void;
  onEliminar: () => void;
}

/** Una semana: panel desplegable con una solapa por dia, y en cada dia sus bloques. */
export function RutinaSemanaPanel({ form, semana, indice, totalSemanas, onCopiarAnterior, onEliminar }: RutinaSemanaPanelProps) {
  const cantidad = contarEjerciciosSemana(semana);

  return (
    <AccordionItem value={semana.clave}>
      <AccordionControl>
        <Group gap="sm">
          <Text fw={700} c="var(--app-text-strong)">Semana {indice + 1}</Text>
          <Badge color="gray">{cantidad === 1 ? '1 ejercicio' : `${cantidad} ejercicios`}</Badge>
        </Group>
      </AccordionControl>

      <AccordionPanel>
        <Stack>
          <Group justify="flex-end" gap="xs">
            {indice > 0 ? (
              <Button size="xs" variant="default" leftSection={<IconCopy size={14} />} onClick={onCopiarAnterior}>
                Copiar semana anterior
              </Button>
            ) : null}
            {totalSemanas > 1 ? (
              <Button size="xs" variant="subtle" color="red" leftSection={<IconTrash size={14} />} onClick={onEliminar}>
                Eliminar semana
              </Button>
            ) : null}
          </Group>

          <Tabs defaultValue={semana.dias[0]?.dia} variant="outline">
            <TabsList>
              {semana.dias.map((dia) => {
                const cantidadDia = contarEjerciciosDia(dia);
                return (
                  <TabsTab
                    key={dia.dia}
                    value={dia.dia}
                    rightSection={cantidadDia > 0 ? <Badge size="xs" circle>{cantidadDia}</Badge> : null}
                  >
                    {DIAS_SEMANA.find((d) => d.value === dia.dia)?.label ?? dia.dia}
                  </TabsTab>
                );
              })}
            </TabsList>

            {semana.dias.map((dia, d) => {
              const pathDia = `semanas.${indice}.dias.${d}`;
              return (
                <TabsPanel key={dia.dia} value={dia.dia} pt="md">
                  <Stack>
                    {dia.bloques.map((bloque, b) => (
                      <RutinaBloqueEditor key={bloque.bloque} form={form} path={`${pathDia}.bloques.${b}`} bloque={bloque} numero={b + 1} />
                    ))}
                    <Textarea
                      label="Notas del día"
                      placeholder="Indicaciones generales para este día"
                      autosize
                      minRows={2}
                      {...form.getInputProps(`${pathDia}.notas`)}
                    />
                  </Stack>
                </TabsPanel>
              );
            })}
          </Tabs>
        </Stack>
      </AccordionPanel>
    </AccordionItem>
  );
}
