import { Alert, Group, List, ListItem } from "@mantine/core";

interface ErrorListProps {
  error?: string | null;
}

export function ErrorList({error}: ErrorListProps) {
  if (!error) return null;

  const lines = error.split("\n").filter(line => line.trim() !== "");
  const isMultiline = lines.length > 1;

  return (
    <Alert color="red">
      <Group justify="space-between">
        {isMultiline ? (
          <List>
            {lines.map((line, index) => (
              <ListItem key={index}>{line}</ListItem>
            ))}
          </List>
        ) : (
         error 
        )}
      </Group>
    </Alert>
  )
}