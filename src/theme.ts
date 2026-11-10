import { createTheme, type MantineColorsTuple } from "@mantine/core";

// Paleta y estilo tomados del diseño de referencia (Tailwind slate + blue, fuente Manrope).

const blue: MantineColorsTuple = [
  "#eff6ff", "#dbeafe", "#bfdbfe", "#93c5fd", "#60a5fa",
  "#3b82f6", "#2563eb", "#1d4ed8", "#1e40af", "#1e3a8a",
];

const gray: MantineColorsTuple = [
  "#f8fafc", "#f1f5f9", "#e2e8f0", "#cbd5e1", "#94a3b8",
  "#64748b", "#475569", "#334155", "#1e293b", "#0f172a",
];

export const theme = createTheme({
  fontFamily: "var(--font-manrope), ui-sans-serif, system-ui, sans-serif",
  headings: {
    fontFamily: "var(--font-manrope), ui-sans-serif, system-ui, sans-serif",
    fontWeight: "700",
  },
  colors: { blue, gray },
  primaryColor: "blue",
  primaryShade: 6,
  defaultRadius: "md",
  radius: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.25rem",
  },
  shadows: {
    xs: "0 1px 2px 0 rgb(15 23 42 / 0.05)",
    sm: "0 1px 3px 0 rgb(15 23 42 / 0.08), 0 1px 2px -1px rgb(15 23 42 / 0.08)",
    md: "0 4px 6px -1px rgb(15 23 42 / 0.08), 0 2px 4px -2px rgb(15 23 42 / 0.08)",
  },
  components: {
    Card: {
      defaultProps: { radius: "lg", withBorder: true, shadow: "xs", padding: "lg" },
      styles: { root: { borderColor: "var(--mantine-color-gray-2)" } },
    },
    Button: {
      defaultProps: { radius: "md" },
      styles: { root: { fontWeight: 600 } },
    },
    Badge: {
      defaultProps: { variant: "light", radius: "xl" },
      styles: { root: { textTransform: "none", fontWeight: 600 } },
    },
    Avatar: {
      defaultProps: { radius: "xl" },
    },
  },
});
