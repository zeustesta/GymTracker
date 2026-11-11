import { createTheme, type CSSVariablesResolver, type MantineColorsTuple } from "@mantine/core";

// Paleta y estilo tomados del diseño de referencia (Tailwind slate + blue, fuente Manrope).

const blue: MantineColorsTuple = [
  "#eff6ff", "#dbeafe", "#bfdbfe", "#93c5fd", "#60a5fa",
  "#3b82f6", "#2563eb", "#1d4ed8", "#1e40af", "#1e3a8a",
];

const gray: MantineColorsTuple = [
  "#f8fafc", "#f1f5f9", "#e2e8f0", "#cbd5e1", "#94a3b8",
  "#64748b", "#475569", "#334155", "#1e293b", "#0f172a",
];

// Modo oscuro sobre la misma escala slate. Mantine usa dark-0 para el texto,
// dark-2 para "dimmed", dark-4 para bordes, dark-6 para inputs y dark-7 para el fondo.
const dark: MantineColorsTuple = [
  "#e2e8f0", "#cbd5e1", "#94a3b8", "#64748b", "#334155",
  "#273449", "#1e293b", "#0f172a", "#0b1120", "#020617",
];

/**
 * Colores semanticos de la app que cambian con el modo claro/oscuro.
 * Usarlos en vez de grises fijos: `c="var(--app-text)"` o `var(--app-border)` en CSS.
 */
export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    "--app-text-strong": "var(--mantine-color-gray-9)",
    "--app-text": "var(--mantine-color-gray-8)",
    "--app-text-muted": "var(--mantine-color-gray-5)",
    "--app-text-subtle": "var(--mantine-color-gray-4)",
    "--app-surface": "var(--mantine-color-white)",
    "--app-page-bg": "var(--mantine-color-gray-0)",
    "--app-border": "var(--mantine-color-gray-2)",
    "--app-border-soft": "var(--mantine-color-gray-1)",
    "--app-header-bg": "rgb(255 255 255 / 0.9)",
    "--app-header-border": "rgb(226 232 240 / 0.8)",
    "--app-table-header-bg": "rgb(248 250 252 / 0.8)",
    "--app-avatar-bg": "var(--mantine-color-gray-9)",
    "--app-navbar-border": "transparent",
  },
  dark: {
    "--app-text-strong": "var(--mantine-color-dark-0)",
    "--app-text": "var(--mantine-color-dark-1)",
    "--app-text-muted": "var(--mantine-color-dark-2)",
    "--app-text-subtle": "var(--mantine-color-dark-3)",
    "--app-surface": "var(--mantine-color-dark-7)",
    "--app-page-bg": "var(--mantine-color-dark-8)",
    "--app-border": "var(--mantine-color-dark-5)",
    "--app-border-soft": "var(--mantine-color-dark-5)",
    "--app-header-bg": "rgb(15 23 42 / 0.85)",
    "--app-header-border": "var(--mantine-color-dark-5)",
    "--app-table-header-bg": "rgb(30 41 59 / 0.5)",
    "--app-avatar-bg": "var(--mantine-color-dark-4)",
    "--app-navbar-border": "var(--mantine-color-dark-5)",
  },
});

export const theme = createTheme({
  fontFamily: "var(--font-manrope), ui-sans-serif, system-ui, sans-serif",
  headings: {
    fontFamily: "var(--font-manrope), ui-sans-serif, system-ui, sans-serif",
    fontWeight: "700",
  },
  colors: { blue, gray, dark },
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
      styles: { root: { borderColor: "var(--app-border)", backgroundColor: "var(--app-surface)" } },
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
