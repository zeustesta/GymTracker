'use client';

import Link from "@/components/Navegacion/Link";
import { ActionIcon, Button, Tooltip, type ButtonProps } from "@mantine/core";
import type { ElementType } from "react";

interface BotonAccionProps {
  label: string;
  icon: ElementType;
  variant?: ButtonProps['variant'];
  color?: ButtonProps['color'];
  /** Con `href` es un enlace; si no, un boton de este `type` (por defecto "button"). */
  href?: string;
  type?: 'button' | 'submit';
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
}

/**
 * Boton del encabezado de rutinas: con texto en escritorio; en el telefono solo el icono,
 * mas grande, para que entren todos en una fila junto a "Volver".
 */
export function BotonAccion({ label, icon: Icon, href, type = 'button', ...props }: BotonAccionProps) {
  if (href !== undefined) {
    return (
      <>
        <Button {...props} component={Link} href={href} leftSection={<Icon size={16} />} visibleFrom="sm">
          {label}
        </Button>
        <Tooltip label={label}>
          <ActionIcon {...props} component={Link} href={href} size="lg" aria-label={label} hiddenFrom="sm">
            <Icon size={20} />
          </ActionIcon>
        </Tooltip>
      </>
    );
  }

  return (
    <>
      <Button {...props} type={type} leftSection={<Icon size={16} />} visibleFrom="sm">
        {label}
      </Button>
      <Tooltip label={label}>
        <ActionIcon {...props} type={type} size="lg" aria-label={label} hiddenFrom="sm">
          <Icon size={20} />
        </ActionIcon>
      </Tooltip>
    </>
  );
}
