'use client';

import { MantineProvider } from "@mantine/core";
import { DatesProvider } from "@mantine/dates";
import { Notifications } from "@mantine/notifications";
import "dayjs/locale/es";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactNode, useState } from "react";
import { crearQueryClient } from "@/lib/queryCache";

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(crearQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <MantineProvider>
        <DatesProvider settings={{locale: 'es', firstDayOfWeek: 1}}>
          {children}
        </DatesProvider>
        <Notifications position="bottom-right" />
      </MantineProvider>
    </QueryClientProvider>
  );
}
