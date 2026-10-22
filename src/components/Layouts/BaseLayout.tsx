import { Card, Group, LoadingOverlay, Stack, Title } from "@mantine/core";
import { ElementType, ReactNode } from "react";
import { ButtonVolver } from "../Buttons/ButtonVolver";
import { ErrorList } from "./ErrorList";

interface BaseLayoutProps {
  children?: ReactNode;
  icon?: ElementType;
  title: string;
  buttons?: ReactNode;
  error?: string;
  loading?: boolean;
}

export function BaseLayout({ children, icon: Icon, title, buttons, error, loading}: BaseLayoutProps) {
  return (
    <Stack>
      {loading ? <LoadingOverlay visible={true} /> : null}
      <Card withBorder>
        <Group justify="space-between">
          <Group wrap="nowrap" style={{ flex: "1 1 0", minWidth: 200 }}>
            {Icon != null ? <Icon size={25} style={{ flexShrink: 0 }} /> : null}
            <Title order={3}>{title}</Title>
          </Group>
          <Group>
            <ButtonVolver />
            {buttons ? <>{buttons}</> : null}
          </Group>
        </Group>
      </Card>
      <ErrorList error={error} />
      {children}
    </Stack>
  )
}