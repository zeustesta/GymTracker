import { iniciales } from "@/lib/formato";
import { Avatar, Group, Text } from "@mantine/core";

interface PersonaCellProps {
  nombre: string;
  apellido?: string | null;
  /** Linea chica abajo del nombre (email, documento...). */
  detalle?: string | null;
  color?: string;
}

/** Celda con avatar de iniciales y nombre en negrita, para las tablas. */
export function PersonaCell({ nombre, apellido, detalle, color = 'blue' }: PersonaCellProps) {
  return (
    <Group gap="sm" wrap="nowrap">
      <Avatar size={36} color={color} variant="light" fz="xs" fw={700}>
        {iniciales(nombre, apellido)}
      </Avatar>
      <div style={{ minWidth: 0 }}>
        <Text size="sm" fw={600} c="var(--app-text)" truncate>
          {apellido ? `${apellido}, ${nombre}` : nombre}
        </Text>
        {detalle ? <Text size="xs" c="var(--app-text-muted)" truncate>{detalle}</Text> : null}
      </div>
    </Group>
  );
}
