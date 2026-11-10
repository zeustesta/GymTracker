import { Tooltip } from "@mantine/core";
import { IconInfoCircle } from "@tabler/icons-react";
import { ReactNode } from "react";

interface LabelConAyudaProps {
  label: string;
  /** Aclaracion del campo: se muestra en un tooltip sobre el icono de informacion. */
  ayuda?: ReactNode;
}

/**
 * Label de un campo con un icono de informacion que muestra la aclaracion en un tooltip.
 * Usarlo en lugar de la prop `description` de Mantine: `label={<LabelConAyuda label="Email" ayuda="..." />}`.
 * Es un `span` inline para que el asterisco de `withAsterisk` siga quedando en la misma linea.
 */
export function LabelConAyuda({ label, ayuda }: LabelConAyudaProps) {
  if (!ayuda) return <>{label}</>;

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      {label}
      <Tooltip label={ayuda} withArrow multiline maw={260} events={{ hover: true, focus: true, touch: true }}>
        <span
          tabIndex={0}
          aria-label={typeof ayuda === 'string' ? ayuda : undefined}
          style={{ display: 'inline-flex', color: 'var(--mantine-color-dimmed)', cursor: 'help' }}
        >
          <IconInfoCircle size={15} stroke={1.8} />
        </span>
      </Tooltip>
    </span>
  );
}
