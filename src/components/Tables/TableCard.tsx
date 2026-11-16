import { Box, Card } from "@mantine/core";
import type { DataTableProps } from "mantine-datatable";
import { ReactNode } from "react";
import { TablaSkeleton } from "../Layouts/Skeletons";
import classes from "./TableCard.module.css";

/**
 * Props comunes de los `DataTable` de los listados: mismo espaciado, encabezado
 * en mayusculas grises y hover en las filas. Usar con spread: `<DataTable {...tablaProps} ... />`.
 */
export const tablaProps = {
  withTableBorder: false,
  minHeight: 180,
  horizontalSpacing: "lg",
  verticalSpacing: "sm",
  highlightOnHover: true,
  classNames: { header: classes.header, footer: classes.footer },
} satisfies Partial<DataTableProps<unknown>>;

interface TableCardProps {
  /** Buscador y filtros, arriba de la tabla. */
  filters?: ReactNode;
  children: ReactNode;
  /**
   * Primera carga (`query.isLoading`): muestra filas esqueleto en lugar de la tabla. Las
   * cargas siguientes (paginar, filtrar) las indica la tabla con `fetching`, sin tapar los datos.
   */
  loading?: boolean;
  /** Columnas del esqueleto (las de la tabla). */
  columnas?: number;
}

/** Tarjeta blanca con los filtros arriba y la tabla abajo, como en el diseño de referencia. */
export function TableCard({ filters, children, loading, columnas = 5 }: TableCardProps) {
  return (
    <Card padding={0}>
      {filters ? (
        <Box px="lg" py="md" className={classes.filters}>
          {filters}
        </Box>
      ) : null}
      {loading ? <TablaSkeleton columnas={columnas} /> : children}
    </Card>
  );
}
