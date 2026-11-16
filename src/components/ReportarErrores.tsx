'use client';

import type { ErrorNavegadorDTO } from "@/types/ErrorLog";
import { useSession } from "next-auth/react";
import { useEffect } from "react";

// Manda a los logs (POST /api/logs) los errores del navegador que nadie capturo:
// - excepciones sueltas (`error`), incluidos los errores de render de React, que React 19
//   reporta por ese mismo evento;
// - promesas rechazadas sin `catch` (`unhandledrejection`);
// - bloqueos de la politica de seguridad (`securitypolicyviolation`), como los del PDF.
// Los errores de la API no hace falta: el servidor ya registra sus 500.

/** Tope por carga de pagina, ademas del que aplica el servidor por usuario. */
const MAX_POR_PAGINA = 10;

function enviar(error: ErrorNavegadorDTO) {
  // keepalive: el reporte sale aunque el usuario cambie de pagina enseguida.
  // Si falla, no se hace nada: reportar un error del reporte podria entrar en bucle.
  fetch('/api/logs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(error),
    keepalive: true,
  }).catch(() => {});
}

function describir(motivo: unknown): { mensaje: string; stack: string | null } {
  if (motivo instanceof Error) return { mensaje: `${motivo.name}: ${motivo.message}`, stack: motivo.stack ?? null };
  return { mensaje: typeof motivo === 'string' ? motivo : String(motivo), stack: null };
}

export function ReportarErrores() {
  const { status } = useSession();

  useEffect(() => {
    // Sin sesion la API responde 401: no tiene sentido reportar.
    if (status !== 'authenticated') return;

    const enviados = new Set<string>();
    const reportar = (mensaje: string, stack: string | null) => {
      // El mismo error repetido (ej. dentro de un intervalo) se manda una sola vez.
      const clave = `${mensaje}|${stack?.split('\n')[1] ?? ''}`;
      if (enviados.has(clave) || enviados.size >= MAX_POR_PAGINA) return;
      enviados.add(clave);
      enviar({ mensaje, stack, ruta: window.location.href });
    };

    const onError = (evento: ErrorEvent) => {
      const { mensaje, stack } = evento.error ? describir(evento.error) : { mensaje: evento.message, stack: null };
      const origen = evento.filename ? `\n    at ${evento.filename}:${evento.lineno}:${evento.colno}` : '';
      reportar(mensaje, stack ?? (origen || null));
    };
    const onRechazo = (evento: PromiseRejectionEvent) => {
      const { mensaje, stack } = describir(evento.reason);
      reportar(`Promesa rechazada sin capturar. ${mensaje}`, stack);
    };
    const onCsp = (evento: SecurityPolicyViolationEvent) => {
      // Las URLs data: traen el contenido entero: se recorta.
      const bloqueado = evento.blockedURI.length > 120 ? `${evento.blockedURI.slice(0, 120)}…` : evento.blockedURI;
      reportar(
        `Bloqueado por la política de seguridad (CSP): ${evento.effectiveDirective} → ${bloqueado || '(inline)'}`,
        evento.sourceFile ? `    at ${evento.sourceFile}:${evento.lineNumber}:${evento.columnNumber}` : null,
      );
    };

    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRechazo);
    document.addEventListener('securitypolicyviolation', onCsp);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRechazo);
      document.removeEventListener('securitypolicyviolation', onCsp);
    };
  }, [status]);

  return null;
}
