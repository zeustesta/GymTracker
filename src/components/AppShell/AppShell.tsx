'use client';

import { ActionIcon, AppShell, AppShellHeader, AppShellMain, AppShellNavbar, AppShellSection, Avatar, Burger, Divider, Group, NavLink, Text, Title, Tooltip } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconCalendarDue, IconCash, IconHome, IconListDetails, IconLogout, IconUserShield, IconUsers } from "@tabler/icons-react";
import { signOut, useSession } from "next-auth/react";
import { Routes } from "@/config/routes";
import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: '/', label: 'Inicio', icon: IconHome },
  { href: '/alumnos', label: 'Alumnos', icon: IconUsers },
  { href: '/planes', label: 'Planes', icon: IconListDetails },
  { href: '/pagos', label: 'Pagos', icon: IconCash },
  { href: '/vencimientos', label: 'Vencimientos', icon: IconCalendarDue }
];

export default function AppShellLayout({ children } : { children: ReactNode }) {
  const [opened, { toggle, close }] = useDisclosure();
  const pathname = usePathname();
  const { data: session } = useSession();

  // El login no lleva header ni navbar.
  if (pathname === Routes.Login) return <>{children}</>;

  const nombreUsuario = session?.user?.name || session?.user?.email || "Usuario";

  return (
    <AppShell 
      header={{ height: 60 }} 
      navbar={{ width:240, breakpoint: 'sm', collapsed: {mobile: !opened} }}
      padding="md"
    >
      <AppShellHeader>
        <Group h="100%" px="md">
          <Burger opened={opened} onClick={toggle} hiddenFrom="sm" />
          <Title order={3}>Gym Tracker</Title>
        </Group>
      </AppShellHeader>

      <AppShellNavbar p="sm">
        <AppShellSection grow>
          {links.map(({href, label, icon: Icon}) => (
            <NavLink
              key={href}
              component={Link}
              href={href}
              label={label}
              leftSection={<Icon />}
              active={href === '/' ? pathname === '/' : pathname.startsWith(href)}
              onClick={close}
            />
          ))}
          {session?.user?.isAdmin && (
            <NavLink
              component={Link}
              href={Routes.Usuarios}
              label="Usuarios"
              leftSection={<IconUserShield />}
              active={pathname.startsWith(Routes.Usuarios)}
              onClick={close}
            />
          )}
        </AppShellSection>

        <AppShellSection>
          <Divider mb="xs" />
          <Group gap="sm" wrap="nowrap">
            <Avatar radius="xl" size={26} src={session?.user?.image ?? null}>
              {nombreUsuario.trim()[0]?.toUpperCase()}
            </Avatar>
            <Text size="sm" fw={600} truncate style={{ flex: 1, minWidth: 0 }}>
              {nombreUsuario}
            </Text>
            <Tooltip label="Cerrar sesión" withArrow>
              <ActionIcon
                variant="subtle"
                color="gray"
                aria-label="Cerrar sesión"
                onClick={() => signOut({ redirectTo: Routes.Login })}
              >
                <IconLogout size={16} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </AppShellSection>
      </AppShellNavbar>

      <AppShellMain>{children}</AppShellMain>
    </AppShell>
  );
}