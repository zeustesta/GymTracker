'use client';

import { Button, Card, Center, Stack, Text, Title } from "@mantine/core";
import { IconBrandGoogle } from "@tabler/icons-react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function mensajeError(error: string | null, email: string | null): string | null {
  if (!error) return null;
  if (error === "AccessDenied" && email) return `El mail "${email}" no está habilitado para ingresar.`;
  if (error === "Inactivo" && email) return `El usuario "${email}" está desactivado. Pedile a un administrador que lo habilite.`;
  if (error === "SesionVencida") return "Tu sesión venció o fue cerrada. Volvé a ingresar.";
  return "No se pudo iniciar sesión. Intentá nuevamente.";
}

function LoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  // Solo rutas internas: evita usar el login para redirigir a otro sitio.
  const callbackUrl = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const error = mensajeError(searchParams.get("error"), searchParams.get("email"));

  return (
    <Center mih="100dvh" p="md">
      <Card withBorder w="100%" maw={380} padding="xl">
        <Stack gap="lg">
          <Stack gap={4} align="center">
            <Title order={2}>Gym Tracker</Title>
            <Text size="sm" c="dimmed">Iniciá sesión para continuar</Text>
          </Stack>
          {error && (
            <Text size="sm" c="red" ta="center">{error}</Text>
          )}
          <Button
            fullWidth
            leftSection={<IconBrandGoogle size={18} />}
            onClick={() => signIn("google", { callbackUrl })}
          >
            Ingresar con Google
          </Button>
        </Stack>
      </Card>
    </Center>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
