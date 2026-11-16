import { Card, Grid, GridCol, Group, SimpleGrid, Skeleton, Stack, type GridColProps } from "@mantine/core";

// Esqueletos de carga con la forma del contenido real: mientras llegan los datos la
// pantalla ya tiene su estructura y no salta cuando aparecen.

/** Un campo de ficha: etiqueta y valor (ver `FichaCampo`). */
function CampoFichaSkeleton() {
  return (
    <Stack gap={8}>
      <Skeleton height={10} width="35%" radius="sm" />
      <Skeleton height={14} width="70%" radius="sm" />
    </Stack>
  );
}

interface FichaSkeletonProps {
  /** Campos de la grilla principal. */
  campos: number;
  /** Columnas desde `sm` (en celular siempre una). */
  columnas?: number;
  /** Agrega un campo de texto largo a todo el ancho (observaciones, descripcion). */
  textoLargo?: boolean;
}

/** Ficha de consulta: una tarjeta con campos en grilla. */
export function FichaSkeleton({ campos, columnas = 2, textoLargo }: FichaSkeletonProps) {
  return (
    <Card>
      <SimpleGrid cols={{ base: 1, sm: columnas }}>
        {Array.from({ length: campos }, (_, i) => <CampoFichaSkeleton key={i} />)}
      </SimpleGrid>
      {textoLargo ? (
        <Stack gap={8} mt="md">
          <Skeleton height={10} width="20%" radius="sm" />
          <Skeleton height={14} radius="sm" />
          <Skeleton height={14} width="60%" radius="sm" />
        </Stack>
      ) : null}
    </Card>
  );
}

interface FormSkeletonProps {
  /** Ancho de cada campo, como el `span` de `GridCol` (ej. `{ base: 12, sm: 6 }`). */
  campos: GridColProps['span'][];
  /** Agrega un textarea a todo el ancho al final. */
  textarea?: boolean;
}

/** Formulario de modificacion: una tarjeta con etiquetas e inputs. */
export function FormSkeleton({ campos, textarea }: FormSkeletonProps) {
  return (
    <Card>
      <Grid>
        {campos.map((span, i) => (
          <GridCol key={i} span={span}>
            <Skeleton height={12} width="40%" radius="sm" mb={8} />
            <Skeleton height={36} radius="md" />
          </GridCol>
        ))}
        {textarea ? (
          <GridCol span={12}>
            <Skeleton height={12} width="20%" radius="sm" mb={8} />
            <Skeleton height={96} radius="md" />
          </GridCol>
        ) : null}
      </Grid>
    </Card>
  );
}

/** Secciones desplegables cerradas (ej. las semanas de una rutina). */
export function SeccionesSkeleton({ cantidad }: { cantidad: number }) {
  return (
    <Stack gap="md">
      {Array.from({ length: cantidad }, (_, i) => <Skeleton key={i} height={52} radius="lg" />)}
    </Stack>
  );
}

/** Titulo y botones del encabezado (ver `BaseLayout`). */
export function TituloSkeleton() {
  return <Skeleton height={30} width={260} maw="100%" radius="sm" my={3} />;
}

export function BotonesSkeleton({ cantidad = 2 }: { cantidad?: number }) {
  return (
    <Group gap="sm">
      {Array.from({ length: cantidad }, (_, i) => <Skeleton key={i} height={36} width={110} radius="md" />)}
    </Group>
  );
}

interface TablaSkeletonProps {
  columnas: number;
  filas?: number;
}

/** Filas de una grilla en su primera carga. Va dentro de `TableCard`, debajo de los filtros. */
export function TablaSkeleton({ columnas, filas = 8 }: TablaSkeletonProps) {
  const anchos = ['70%', '50%', '60%', '40%', '55%'];
  return (
    <Stack gap={0} aria-busy="true" aria-label="Cargando">
      <Group px="lg" py="sm" gap="lg" wrap="nowrap" style={{ borderBottom: '1px solid var(--app-border-soft)' }}>
        {Array.from({ length: columnas }, (_, c) => <Skeleton key={c} height={10} width={60} radius="sm" style={{ flex: 1 }} />)}
      </Group>
      {Array.from({ length: filas }, (_, f) => (
        <Group key={f} px="lg" py={14} gap="lg" wrap="nowrap" style={{ borderBottom: '1px solid var(--app-border-soft)' }}>
          {Array.from({ length: columnas }, (_, c) => (
            <div key={c} style={{ flex: 1 }}>
              <Skeleton height={14} width={anchos[(f + c) % anchos.length]} radius="sm" />
            </div>
          ))}
        </Group>
      ))}
    </Stack>
  );
}
