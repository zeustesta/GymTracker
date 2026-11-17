'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { FichaSkeleton, SeccionesSkeleton } from "@/components/Layouts/Skeletons";
import { FichaCampo } from "@/components/Layouts/FichaCampo";
import { Routes } from "@/config/routes";
import { HttpError } from "@/lib/apiFetch";
import { formatFecha } from "@/lib/formato";
import { buscarEnListas } from "@/lib/queryCache";
import { queryKeys } from "@/lib/queryKeys";
import { RutinaService } from "@/services/RutinaService";
import {
  BLOQUES_RUTINA,
  COLOR_BLOQUE,
  type RutinaBloqueDTO,
  type RutinaDiaDTO,
  type RutinaRowDTO,
  type RutinaSemanaDTO,
} from "@/types/Rutina";
import {
  Accordion,
  AccordionControl,
  AccordionItem,
  AccordionPanel,
  Anchor,
  Badge,
  Box,
  Button,
  Card,
  Collapse,
  Group,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  Text,
  ThemeIcon,
  UnstyledButton,
} from "@mantine/core";
import { IconChevronDown, IconClipboardList, IconFileExport, IconPencil, IconPlayerPlay, IconTrash } from "@tabler/icons-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "@/components/Navegacion/Link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BotonAccion } from "./BotonAccion";
import { NombreDia, solapasDiasClassNames } from "./DiasSolapas";
import { EliminarRutinaModal } from "./EliminarRutinaModal";
import { etiquetarSuperseries } from "./rutinaFormValues";
import { useExportarRutinaPdf } from "./useExportarRutinaPdf";

const BORDE = '1px solid var(--app-border-soft)';

const contarDia = (dia: RutinaDiaDTO) => dia.bloques.reduce((total, bloque) => total + bloque.ejercicios.length, 0);

export function RutinaVer({ id }: { id: number }) {
  const router = useRouter();
  const [eliminando, setEliminando] = useState(false);
  const { exportar, exportando } = useExportarRutinaPdf();

  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.rutinas.detail(id),
    queryFn: () => RutinaService.GetById(id),
  });

  // La fila de la grilla no trae las semanas, pero alcanza para el encabezado y los datos
  // generales: se muestran enseguida y las semanas quedan como esqueleto hasta que llegan.
  const rutina = query.data;
  const fila: RutinaRowDTO | undefined =
    rutina ?? (query.isLoading ? buscarEnListas<RutinaRowDTO>(queryClient, queryKeys.rutinas.all(), id) : undefined);

  if (!fila) {
    const noExiste = query.error instanceof HttpError && query.error.status === 404;
    return (
      <BaseLayout
        title="Rutina"
        icon={IconClipboardList}
        loading={query.isLoading}
        skeleton={<><FichaSkeleton campos={4} /><SeccionesSkeleton cantidad={4} /></>}
        skeletonTitle
        error={query.isError ? (noExiste ? "La rutina no existe." : "No se pudo cargar la rutina.") : undefined}
      />
    );
  }

  return (
    <BaseLayout
      title={fila.nombre}
      icon={IconClipboardList}
      buttons={
        <>
          <BotonAccion label="Eliminar" icon={IconTrash} variant="light" color="red" onClick={() => setEliminando(true)} />
          <BotonAccion
            label="Exportar"
            icon={IconFileExport}
            variant="default"
            loading={exportando}
            disabled={!rutina}
            onClick={() => rutina && exportar({ ...rutina, alumno: `${rutina.alumnoApellido}, ${rutina.alumnoNombre}` })}
          />
          <BotonAccion label="Modificar" icon={IconPencil} href={Routes.RutinaEditar(fila.id)} />
        </>
      }
    >
      <EliminarRutinaModal
        rutina={eliminando ? fila : null}
        onClose={() => setEliminando(false)}
        onEliminado={() => router.replace(Routes.Rutinas)}
      />

      <Card>
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <FichaCampo label="Alumno">
            <Anchor component={Link} href={Routes.AlumnoVer(fila.alumnoId)}>
              {fila.alumnoApellido}, {fila.alumnoNombre}
            </Anchor>
            <Text size="sm" c="var(--app-text-muted)">{fila.alumnoDocumento}</Text>
          </FichaCampo>
          <FichaCampo label="Fecha de inicio">{formatFecha(fila.fechaInicio)}</FichaCampo>
          <FichaCampo label="Objetivo">
            {rutina ? rutina.objetivo : <Skeleton height={14} width="60%" radius="sm" mt={4} />}
          </FichaCampo>
          <FichaCampo label="Duración">{fila.cantidadSemanas === 1 ? '1 semana' : `${fila.cantidadSemanas} semanas`}</FichaCampo>
        </SimpleGrid>
      </Card>

      {rutina ? <SemanasVista semanas={rutina.semanas} /> : <SeccionesSkeleton cantidad={fila.cantidadSemanas} />}
    </BaseLayout>
  );
}

/** Una seccion desplegable por semana (arranca abierta la primera) y una solapa por dia. */
function SemanasVista({ semanas }: { semanas: RutinaSemanaDTO[] }) {
  return (
    <Accordion
      multiple
      variant="separated"
      defaultValue={semanas.length > 0 ? [String(semanas[0].numero)] : []}
      styles={{
        item: {
          backgroundColor: 'var(--app-surface)',
          border: '1px solid var(--app-border)',
          borderRadius: 'var(--mantine-radius-lg)',
          boxShadow: 'var(--mantine-shadow-xs)',
        },
      }}
    >
      {semanas.map((semana) => {
        const cantidad = semana.dias.reduce((total, dia) => total + contarDia(dia), 0);
        // Arranca en el primer dia con algo cargado.
        const primerDia = semana.dias.find((dia) => contarDia(dia) > 0 || dia.notas) ?? semana.dias[0];

        return (
          <AccordionItem key={semana.numero} value={String(semana.numero)}>
            <AccordionControl>
              <Group gap="sm">
                <Text fw={700} c="var(--app-text-strong)">Semana {semana.numero}</Text>
                <Badge color="gray">{cantidad === 1 ? '1 ejercicio' : `${cantidad} ejercicios`}</Badge>
              </Group>
            </AccordionControl>

            <AccordionPanel>
              <Tabs defaultValue={primerDia?.dia} variant="outline" classNames={solapasDiasClassNames}>
                <TabsList>
                  {semana.dias.map((dia) => {
                    const cantidadDia = contarDia(dia);
                    return (
                      <TabsTab
                        key={dia.dia}
                        value={dia.dia}
                        rightSection={cantidadDia > 0 ? <Badge size="xs" circle>{cantidadDia}</Badge> : null}
                      >
                        <NombreDia dia={dia.dia} />
                      </TabsTab>
                    );
                  })}
                </TabsList>

                {semana.dias.map((dia) => (
                  <TabsPanel key={dia.dia} value={dia.dia} pt="md">
                    <DiaVista dia={dia} />
                  </TabsPanel>
                ))}
              </Tabs>
            </AccordionPanel>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}

function DiaVista({ dia }: { dia: RutinaDiaDTO }) {
  const bloques = dia.bloques.filter((bloque) => bloque.ejercicios.length > 0);

  if (bloques.length === 0 && !dia.notas) {
    return <Text size="sm" c="var(--app-text-subtle)" ta="center" py="lg">No hay ejercicios para este día.</Text>;
  }

  return (
    <Stack>
      {bloques.map((bloque) => (
        <BloqueVista key={bloque.bloque} bloque={bloque} numero={BLOQUES_RUTINA.findIndex((b) => b.value === bloque.bloque) + 1} />
      ))}
      {dia.notas ? <FichaCampo label="Notas del día">{dia.notas}</FichaCampo> : null}
    </Stack>
  );
}

/** Un bloque del dia con sus ejercicios, solo lectura. Mismo aspecto que `RutinaBloqueEditor`. */
function BloqueVista({ bloque, numero }: { bloque: RutinaBloqueDTO; numero: number }) {
  const config = BLOQUES_RUTINA.find((b) => b.value === bloque.bloque);
  const color = COLOR_BLOQUE[bloque.bloque];
  const etiquetas = etiquetarSuperseries(bloque.ejercicios);
  // Arranca desplegado; el encabezado entero lo contrae o despliega.
  const [abierto, setAbierto] = useState(true);

  return (
    <Paper withBorder radius="md" style={{ overflow: 'hidden', borderColor: 'var(--app-border)' }}>
      <UnstyledButton
        onClick={() => setAbierto((actual) => !actual)}
        aria-expanded={abierto}
        w="100%"
        px="md"
        py="sm"
        style={{ backgroundColor: 'var(--app-table-header-bg)', borderBottom: abierto ? BORDE : undefined }}
      >
        <Group justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap" style={{ minWidth: 0 }}>
            <ThemeIcon variant="light" color={color} radius="md" size={36}>
              <Text size="sm" fw={800}>{numero}</Text>
            </ThemeIcon>
            <div style={{ minWidth: 0 }}>
              <Group gap="xs">
                <Text size="sm" fw={700} c="var(--app-text-strong)">{config?.label ?? bloque.bloque}</Text>
                <Badge size="sm" color="gray">{bloque.ejercicios.length}</Badge>
              </Group>
              {config?.detalle ? <Text size="xs" c="var(--app-text-muted)">{config.detalle}</Text> : null}
            </div>
          </Group>
          <IconChevronDown
            size={18}
            color="var(--app-text-muted)"
            style={{ flexShrink: 0, transform: abierto ? 'rotate(180deg)' : undefined, transition: 'transform 150ms ease' }}
          />
        </Group>
      </UnstyledButton>

      <Collapse expanded={abierto}>
        {bloque.ejercicios.map((ejercicio, indice) => {
          const etiqueta = etiquetas[indice];
          const dosis = [
            ejercicio.series !== null ? `${ejercicio.series} series` : null,
            ejercicio.repeticiones ? `${ejercicio.repeticiones} reps` : null,
            ejercicio.carga ? `Carga: ${ejercicio.carga}` : null,
          ].filter(Boolean).join(' · ');

          return (
            <Box
              key={indice}
              px="md"
              py="sm"
              style={{
                borderTop: indice > 0 ? BORDE : undefined,
                ...(etiqueta
                  ? { borderLeft: `3px solid var(--mantine-color-${color}-5)`, backgroundColor: `var(--mantine-color-${color}-light)` }
                  : {}),
              }}
            >
              <Group justify="space-between" wrap="nowrap" align="flex-start">
                <Group gap="sm" wrap="nowrap" align="flex-start" style={{ minWidth: 0 }}>
                  {etiqueta ? (
                    <Badge color={color} variant="filled" mt={2}>{etiqueta.letra}{etiqueta.posicion}</Badge>
                  ) : (
                    <Badge color="gray" variant="light" mt={2}>{indice + 1}</Badge>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <Text fw={600} c="var(--app-text-strong)">{ejercicio.ejercicioNombre}</Text>
                    {dosis ? <Text size="sm" c="var(--app-text-muted)">{dosis}</Text> : null}
                    {ejercicio.notas ? <Text size="sm" c="var(--app-text)" style={{ whiteSpace: 'pre-line' }}>{ejercicio.notas}</Text> : null}
                  </div>
                </Group>
                {ejercicio.videoUrl ? (
                  <Button
                    component="a"
                    href={ejercicio.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="compact-sm"
                    variant="subtle"
                    leftSection={<IconPlayerPlay size={14} />}
                  >
                    Video
                  </Button>
                ) : null}
              </Group>
            </Box>
          );
        })}
      </Collapse>
    </Paper>
  );
}
