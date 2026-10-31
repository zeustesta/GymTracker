import { Stack, Text, Title } from "@mantine/core";

export default function HomePage() {
  return (
    <Stack>
      <Title order={2}>Gym Tracker</Title>
      <Text c="dimmed">Alumnos, pagos y vencimientos de cuotas.</Text>
    </Stack>
  );
}
