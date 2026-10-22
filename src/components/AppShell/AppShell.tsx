'use client';

import { AppShell, AppShellHeader, AppShellMain, AppShellNavbar, Burger, Group, NavLink, Title } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconCalendarDue, IconCash, IconHome, IconListDetails, IconUsers } from "@tabler/icons-react";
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
      </AppShellNavbar>

      <AppShellMain>{children}</AppShellMain>
    </AppShell>
  );
}