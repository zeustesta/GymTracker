import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Headers de seguridad para todas las respuestas.
// `script-src`/`style-src` necesitan 'unsafe-inline': el ColorSchemeScript de Mantine
// inyecta un <script> inline antes de hidratar y varios componentes usan `style` inline.
// `img-src https:` deja cargar la foto de perfil de Google en el header.
// El PDF de rutinas (@react-pdf/renderer) diagrama con yoga, un WebAssembly embebido como
// URL `data:`: necesita `connect-src data:` para leerlo y 'wasm-unsafe-eval' para compilarlo
// (este ultimo solo permite WebAssembly, no eval de JavaScript).
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  `connect-src 'self' data:${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  reactCompiler: true,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
