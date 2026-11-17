'use client';

import { ActionIcon, AppShell, AppShellHeader, AppShellMain, AppShellNavbar, AppShellSection, Avatar, Box, Burger, CloseButton, Divider, Group, ScrollArea, Text, Tooltip, useComputedColorScheme, useMantineColorScheme } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconBarbell, IconBug, IconCalendarDue, IconCash, IconClipboardList, IconHome, IconListDetails, IconLogout, IconMoon, IconSun, IconUserShield, IconUsers, type Icon } from "@tabler/icons-react";
import dayjs from "dayjs";
import "dayjs/locale/es";
import { signOut, useSession } from "next-auth/react";
import { Routes } from "@/config/routes";
import { ReactNode } from "react";
import Link from "@/components/Navegacion/Link";
import { usePathname } from "next/navigation";
import classes from "./AppShell.module.css";

interface NavItem {
  href: string;
  label: string;
  icon: Icon;
}

const gestion: NavItem[] = [
  { href: Routes.Home, label: 'Inicio', icon: IconHome },
  { href: Routes.Vencimientos, label: 'Vencimientos', icon: IconCalendarDue },
  { href: Routes.Rutinas, label: 'Rutinas', icon: IconClipboardList },
  { href: Routes.Pagos, label: 'Pagos', icon: IconCash },
  { href: Routes.Alumnos, label: 'Alumnos', icon: IconUsers },
  { href: Routes.Ejercicios, label: 'Ejercicios', icon: IconBarbell },
  { href: Routes.Planes, label: 'Planes', icon: IconListDetails },
];

const administracion: NavItem[] = [
  { href: Routes.Usuarios, label: 'Usuarios', icon: IconUserShield },
];

/** Solo el administrador global (ADMIN_EMAIL). */
const sistema: NavItem[] = [
  { href: Routes.Logs, label: 'Logs de errores', icon: IconBug },
];

function iniciales(nombre: string): string {
  const partes = nombre.split(/[\s@.]+/).filter(Boolean);
  return ((partes[0]?.[0] ?? '') + (partes[1]?.[0] ?? '')).toUpperCase() || '?';
}

/** "Martes 10 de noviembre". */
function fechaHoy(): string {
  const texto = dayjs().locale('es').format('dddd D [de] MMMM');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Alterna entre claro y oscuro. La eleccion queda guardada en el navegador. */
function BotonModo() {
  const { setColorScheme } = useMantineColorScheme();
  const actual = useComputedColorScheme('light', { getInitialValueInEffect: true });

  return (
    <Tooltip label="Cambiar modo claro / oscuro" withArrow>
      <ActionIcon
        variant="subtle"
        color="gray"
        size="lg"
        radius="xl"
        aria-label="Cambiar modo claro / oscuro"
        onClick={() => setColorScheme(actual === 'dark' ? 'light' : 'dark')}
      >
        <IconMoon size={18} className={classes.iconoModoOscuro} />
        <IconSun size={18} className={classes.iconoModoClaro} />
      </ActionIcon>
    </Tooltip>
  );
}

export default function AppShellLayout({ children } : { children: ReactNode }) {
  const [opened, { toggle, close }] = useDisclosure();
  const pathname = usePathname();
  const { data: session } = useSession();

  // El login no lleva header ni navbar.
  if (pathname === Routes.Login) return <>{children}</>;

  const nombreUsuario = session?.user?.name || session?.user?.email || "Usuario";
  const rolUsuario = session?.user?.isAdmin ? "Administrador" : "Profesor";

  const isActive = (href: string) =>
    href === Routes.Home ? pathname === Routes.Home : pathname === href || pathname.startsWith(`${href}/`);

  const renderSeccion = (titulo: string, items: NavItem[]) => (
    <div className={classes.section}>
      <Text className={classes.sectionLabel}>{titulo}</Text>
      {items.map(({ href, label, icon: ItemIcon }) => (
        <Link
          key={href}
          href={href}
          className={classes.link}
          data-active={isActive(href) || undefined}
          onClick={close}
        >
          <ItemIcon size={19} stroke={1.8} />
          {label}
        </Link>
      ))}
    </div>
  );

  return (
    <AppShell
      layout="alt"
      header={{ height: 72 }}
      navbar={{ width: 256, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding={{ base: 'md', sm: 'xl' }}
    >
      <AppShellHeader className={classes.header}>
        <Group h="100%" px={{ base: 'md', sm: 'xl' }} justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" aria-label="Abrir menú" />
            <Text className={classes.fecha} visibleFrom="xs" suppressHydrationWarning>
              {fechaHoy()}
            </Text>
          </Group>

          <Group gap="sm" wrap="nowrap">
            <BotonModo />
            <Group gap="sm" wrap="nowrap">
              <Avatar size={36} src={session?.user?.image ?? null} classNames={{ placeholder: classes.userAvatar }}>
                {iniciales(nombreUsuario)}
              </Avatar>
              {/* En el telefono no van el nombre ni el separador: el avatar queda junto a "Cerrar sesión". */}
              <Box miw={0} visibleFrom="sm">
                <Text size="sm" fw={700} c="var(--app-text)" truncate maw={180}>{nombreUsuario}</Text>
                <Text size="xs" c="var(--app-text-subtle)">{rolUsuario}</Text>
              </Box>
            </Group>
            <Divider orientation="vertical" my={18} visibleFrom="sm" />
            <Tooltip label="Cerrar sesión" withArrow>
              <ActionIcon
                variant="subtle"
                color="gray"
                size="lg"
                radius="xl"
                aria-label="Cerrar sesión"
                onClick={() => signOut({ redirectTo: Routes.Login })}
              >
                <IconLogout size={18} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>
      </AppShellHeader>

      <AppShellNavbar className={classes.navbar}>
        <AppShellSection className={classes.brand}>
          <Group gap="sm" wrap="nowrap">
            <div className={classes.logo}>GT</div>
            <div>
              <div className={classes.brandName}>Gym Tracker</div>
              <div className={classes.brandSubtitle}>Panel de gestión</div>
            </div>
          </Group>
          <CloseButton hiddenFrom="sm" onClick={close} aria-label="Cerrar menú" className={classes.closeButton} variant="transparent" />
        </AppShellSection>

        <AppShellSection grow component={ScrollArea} className={classes.nav}>
          {renderSeccion('Gestión', gestion)}
          {session?.user?.isAdmin && renderSeccion('Administración', administracion)}
          {session?.user?.adminGlobal && renderSeccion('Sistema', sistema)}
        </AppShellSection>
      </AppShellNavbar>

      <AppShellMain className={classes.main}>
        <div className={classes.content}>{children}</div>
      </AppShellMain>
    </AppShell>
  );
}
