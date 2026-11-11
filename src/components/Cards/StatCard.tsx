import { Card, Group, Text, ThemeIcon, UnstyledButton } from "@mantine/core";
import { ElementType } from "react";
import classes from "./StatCard.module.css";

interface StatCardProps {
  icon: ElementType;
  label: string;
  value: number | string;
  /** Texto chico abajo del valor. */
  detail?: string;
  color: string;
  /** Si se pasa, la tarjeta funciona como filtro. */
  onClick?: () => void;
  active?: boolean;
}

export function StatCard({ icon: Icon, label, value, detail, color, onClick, active }: StatCardProps) {
  const contenido = (
    <Card className={classes.card} data-active={active || undefined} data-clickable={onClick ? true : undefined} style={{ '--stat-color': `var(--mantine-color-${color}-5)` } as React.CSSProperties}>
      <Group justify="space-between" align="flex-start">
        <ThemeIcon size={44} radius="md" variant="light" color={color}>
          <Icon size={22} stroke={1.8} />
        </ThemeIcon>
      </Group>
      <Text mt="lg" size="sm" fw={500} c="var(--app-text-muted)">{label}</Text>
      <Text mt={4} fz={30} fw={700} lh={1.1} c="var(--app-text-strong)" style={{ letterSpacing: '-0.02em' }}>{value}</Text>
      {detail ? <Text mt={4} size="xs" c="var(--app-text-subtle)">{detail}</Text> : null}
    </Card>
  );

  if (!onClick) return contenido;

  return (
    <UnstyledButton onClick={onClick} aria-pressed={!!active} style={{ display: 'block', width: '100%' }}>
      {contenido}
    </UnstyledButton>
  );
}
