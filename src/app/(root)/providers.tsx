'use client';

import { MantineProvider } from "@mantine/core";
import { DatesProvider } from "@mantine/dates";
import { Notifications } from "@mantine/notifications";
import "dayjs/locale/es";
import { QueryClientProvider } from "@tanstack/react-query";
import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { ReactNode, useState } from "react";
import { ReportarErrores } from "@/components/ReportarErrores";
import { crearQueryClient } from "@/lib/queryCache";
import { cssVariablesResolver, theme } from "@/theme";

export default function Providers({ children, session }: { children: ReactNode; session: Session | null }) {
  const [queryClient] = useState(crearQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <MantineProvider theme={theme} cssVariablesResolver={cssVariablesResolver} defaultColorScheme="auto">
        <DatesProvider settings={{locale: 'es', firstDayOfWeek: 1}}>
          {/* Sin refetchOnWindowFocus: next-auth consultaba /api/auth/session cada vez que se
              volvia a la pestaña. La API valida la sesion en cada pedido (proxy.ts y withHandler),
              asi que una sesion vencida igual se corta en la proxima accion. */}
          <SessionProvider session={session} refetchOnWindowFocus={false}>
            <ReportarErrores />
            {children}
          </SessionProvider>
        </DatesProvider>
        <Notifications position="bottom-right" />
      </MantineProvider>
    </QueryClientProvider>
  );
}
