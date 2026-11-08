import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import 'mantine-datatable/styles.layer.css';
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import { ReactNode } from "react";
import Providers from "./providers";
import AppShellLayout from "@/components/AppShell/AppShell";
import { auth } from "@/lib/auth";

export const metadata = {
  title: 'Gym Tracker',
  description: 'Aplicación para el seguimiento de vencimiento de cuotas.',
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  // La sesion se resuelve en el servidor y se pasa al cliente: el header la muestra sin esperar un fetch.
  const session = await auth();

  return (
    <html lang="es" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <Providers session={session}>
          <AppShellLayout>{children}</AppShellLayout>
        </Providers>
      </body>
    </html>
  )
}
