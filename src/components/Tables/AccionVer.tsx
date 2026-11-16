import { ActionIcon, Tooltip } from "@mantine/core";
import { IconEye } from "@tabler/icons-react";
import Link from "@/components/Navegacion/Link";

/** Unica accion de las grillas: abre la ficha, que es la que ofrece modificar, eliminar, etc. */
export function AccionVer({ href, label }: { href: string; label: string }) {
  return (
    <Tooltip label={label}>
      <ActionIcon component={Link} href={href} variant="subtle" color="gray" aria-label={label}>
        <IconEye size={16} />
      </ActionIcon>
    </Tooltip>
  );
}
