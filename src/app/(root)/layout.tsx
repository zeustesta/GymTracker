import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import 'mantine-datatable/styles.layer.css';
import './globals.css';
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import { Manrope } from "next/font/google";
import { ReactNode } from "react";
import Providers from "./providers";
import AppShellLayout from "@/components/AppShell/AppShell";
import { auth } from "@/lib/auth";

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
});

export const metadata = {
  title: 'Gym Tracker',
  description: 'Aplicación para el seguimiento de vencimiento de cuotas.',
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  // La sesion se resuelve en el servidor y se pasa al cliente: el header la muestra sin esperar un fetch.
  const session = await auth();

  return (
    <html lang="es" className={manrope.variable} {...mantineHtmlProps}>
      <head>
        {/* "auto": sigue al sistema hasta que el usuario elija un modo desde el header. */}
        <ColorSchemeScript defaultColorScheme="auto" />
      </head>
      <body>
        <Providers session={session}>
          <AppShellLayout>{children}</AppShellLayout>
        </Providers>
      </body>
    </html>
  )
}
