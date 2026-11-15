import { Card, Stack } from "@mantine/core";
import { ElementType, FormEventHandler, ReactNode } from "react";
import { BaseLayout } from "./BaseLayout";

interface ABMLayoutProps {
  children: ReactNode;
  icon?: ElementType;
  title: string;
  buttons?: ReactNode;
  error?: string;
  loading?: boolean;
  onSubmit?: FormEventHandler<HTMLFormElement>;
}

/** Alta o modificacion: los campos van dentro de una tarjeta, igual que en los listados y las fichas. */
export function ABMLayout({ children, icon: Icon, title, buttons, error, loading, onSubmit }: ABMLayoutProps) {
  return (
    <form onSubmit={onSubmit}>
      <BaseLayout icon={Icon} buttons={buttons} title={title} error={error} loading={loading}>
        <Card>
          <Stack>{children}</Stack>
        </Card>
      </BaseLayout>
    </form>
  );
}
