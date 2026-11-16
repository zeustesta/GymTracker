import { Group, LoadingOverlay, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { ElementType, ReactNode } from "react";
import { ButtonVolver } from "../Buttons/ButtonVolver";
import { ErrorList } from "./ErrorList";
import { BotonesSkeleton, TituloSkeleton } from "./Skeletons";

interface BaseLayoutProps {
  children?: ReactNode;
  icon?: ElementType;
  /** Texto chico en azul arriba del titulo (ej. "Gestión"). */
  eyebrow?: string;
  title: string;
  description?: string;
  buttons?: ReactNode;
  /** Boton para volver a la pagina anterior. En los listados no hace falta. */
  withBack?: boolean;
  error?: string;
  loading?: boolean;
  /**
   * Esqueleto que se muestra en lugar del contenido mientras `loading` (ver Skeletons.tsx).
   * Con esqueleto, los botones tambien se muestran como esqueleto. Sin el, se tapa la
   * pantalla con un overlay.
   */
  skeleton?: ReactNode;
  /** Mientras carga, el titulo tambien es esqueleto (cuando es el nombre de lo que se carga). */
  skeletonTitle?: boolean;
}

export function BaseLayout({ children, icon: Icon, eyebrow, title, description, buttons, withBack = true, error, loading, skeleton, skeletonTitle }: BaseLayoutProps) {
  const conEsqueleto = !!loading && skeleton !== undefined;

  return (
    <Stack gap="lg" pos="relative">
      <LoadingOverlay visible={!!loading && !conEsqueleto} overlayProps={{ blur: 1 }} />

      <Group justify="space-between" align="flex-end" gap="md">
        <Group gap="md" wrap="nowrap" style={{ flex: "1 1 0", minWidth: 220 }}>
          {Icon != null ? (
            <ThemeIcon size={48} radius="md" variant="light" visibleFrom="xs">
              <Icon size={24} stroke={1.8} />
            </ThemeIcon>
          ) : null}
          <div style={{ minWidth: 0 }}>
            {eyebrow ? <Text size="sm" fw={600} c="blue.6">{eyebrow}</Text> : null}
            {conEsqueleto && skeletonTitle ? (
              <TituloSkeleton />
            ) : (
              <Title order={1} fz={{ base: 24, sm: 30 }} lh={1.2} c="var(--app-text-strong)" style={{ letterSpacing: '-0.02em' }}>
                {title}
              </Title>
            )}
            {description ? <Text size="sm" c="var(--app-text-muted)" mt={6}>{description}</Text> : null}
          </div>
        </Group>

        {withBack || buttons || conEsqueleto ? (
          <Group gap="sm">
            {withBack ? <ButtonVolver /> : null}
            {conEsqueleto ? <BotonesSkeleton /> : buttons}
          </Group>
        ) : null}
      </Group>

      <ErrorList error={error} />
      {conEsqueleto ? skeleton : children}
    </Stack>
  )
}
