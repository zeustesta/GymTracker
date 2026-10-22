'use client';

import { ActionIcon, Tooltip } from "@mantine/core";
import { IconArrowBack } from "@tabler/icons-react";
import { useRouter } from "next/navigation";

export function ButtonVolver() {
  const label = "Volver";
  const router = useRouter();

  return (
    <Tooltip label={label}>
      <ActionIcon
        aria-label={label}
        variant="default"
        size="lg"
        onClick={() => router.back()}
      >
        <IconArrowBack size={20} />
      </ActionIcon>
    </Tooltip>
  )
}