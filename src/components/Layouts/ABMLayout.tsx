import { Stack } from "@mantine/core";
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

export function ABMLayout({ children, icon: Icon, title, buttons, error, loading, onSubmit }: ABMLayoutProps) {
  return (
    <form onSubmit={onSubmit}>
      <BaseLayout icon={Icon} buttons={buttons} title={title} error={error} loading={loading}>
        <Stack>{children}</Stack>
      </BaseLayout>
    </form>
  );
}