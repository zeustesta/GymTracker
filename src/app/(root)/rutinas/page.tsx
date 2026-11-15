'use client';

import { BaseLayout } from "@/components/Layouts/BaseLayout";
import { AlumnoSelect } from "@/components/Selects/AlumnoSelect";
import { AccionVer } from "@/components/Tables/AccionVer";
import { PersonaCell } from "@/components/Tables/PersonaCell";
import { TableCard, tablaProps } from "@/components/Tables/TableCard";
import { Routes } from "@/config/routes";
import { formatFecha } from "@/lib/formato";
import type { RutinaRowDTO } from "@/types/Rutina";
import { Button, Group, Text, TextInput } from "@mantine/core";
import { IconClipboardList, IconPlus, IconSearch } from "@tabler/icons-react";
import { DataTable } from "mantine-datatable";
import Link from "next/link";
import { useState } from "react";

// BOCETO: todavia no hay API de rutinas, la grilla siempre esta vacia.
// Los filtros guardan su estado para cuando se conecte la query.
const RUTINAS: RutinaRowDTO[] = [];

export default function RutinasPage() {
  const [q, setQ] = useState('');
  const [alumnoId, setAlumnoId] = useState<string | null>(null);

  return (
    <BaseLayout
      eyebrow="Gestión"
      title="Rutinas"
      description="Planes de entrenamiento de cada alumno."
      icon={IconClipboardList}
      withBack={false}
      buttons={
        <Button component={Link} href={Routes.RutinasNueva} leftSection={<IconPlus size={16} />}>
          Nueva rutina
        </Button>
      }
    >
      <TableCard
        filters={
          <Group align="end">
            <TextInput
              label="Nombre de la rutina"
              placeholder="Buscar por nombre"
              leftSection={<IconSearch size={16} />}
              value={q}
              onChange={(e) => setQ(e.currentTarget.value)}
              style={{ flex: 1, minWidth: 220 }}
            />

            <AlumnoSelect
              label="Alumno"
              placeholder="Todos"
              clearable
              value={alumnoId}
              onChange={setAlumnoId}
            />
          </Group>
        }
      >
        <DataTable
          {...tablaProps}
          records={RUTINAS}
          columns={[
            {
              accessor: 'acciones',
              title: '',
              width: 60,
              render: (rutina) => <AccionVer href={Routes.RutinaVer(rutina.id)} label="Ver rutina" />,
            },
            {
              accessor: 'nombre',
              title: 'Rutina',
              render: (rutina) => <Text size="sm" fw={600} c="var(--app-text)">{rutina.nombre}</Text>,
            },
            {
              accessor: 'alumno',
              title: 'Alumno',
              render: (rutina) => (
                <PersonaCell nombre={rutina.alumnoNombre} apellido={rutina.alumnoApellido} detalle={rutina.alumnoDocumento} />
              ),
            },
            { accessor: 'fechaInicio', title: 'Inicio', render: (rutina) => formatFecha(rutina.fechaInicio) },
            { accessor: 'cantidadSemanas', title: 'Semanas', textAlign: 'right', width: 110 },
          ]}
          noRecordsText="No se encontraron rutinas"
        />
      </TableCard>
    </BaseLayout>
  );
}
