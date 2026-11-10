import { Routes } from "@/config/routes";

export class HttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

let redirigiendoAlLogin = false;

/**
 * 401: la sesion vencio o se corto (usuario desactivado) con la pantalla abierta.
 * Manda al login con `next` para volver a la misma pantalla. Una sola vez aunque
 * fallen varias queries juntas. Recarga completa (no router) para salir del estado actual.
 */
function irAlLogin() {
  if (typeof window === "undefined" || redirigiendoAlLogin) return;
  const { pathname, search } = window.location;
  if (pathname === Routes.Login) return;

  redirigiendoAlLogin = true;
  const destino = new URL(Routes.Login, window.location.origin);
  destino.searchParams.set("error", "SesionVencida");
  destino.searchParams.set("next", `${pathname}${search}`);
  window.location.assign(destino.href);
}

async function handle<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as T;
  // El 403 (falta de permisos) sigue mostrando el error normal.
  if (res.status === 401) irAlLogin();

  const text = await res.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    if (res.ok) throw new HttpError("La respuesta del servidor no es válida.", res.status);
  }

  if (!res.ok) {
    const message =
      body?.Errors?.join("\n") ??
      (res.status >= 500
        ? "Ocurrió un error en el servidor. Intentá de nuevo en unos minutos."
        : `Error ${res.status}`);
    throw new HttpError(message, res.status);
  }

  return body as T;
}

export function apiGet<T>(path: string): Promise<T> {
  return fetch(path, { headers: { Accept: "application/json" } }).then((r) => handle<T>(r));
}

export function apiPost<T>(path: string, body: unknown): Promise<T> {
  return fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then((r) => handle<T>(r));
}

export function apiPut<T>(path: string, body: unknown): Promise<T> {
  return fetch(path, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then((r) => handle<T>(r));
}

export function apiDelete<T = void>(path: string): Promise<T> {
  return fetch(path, { method: "DELETE" }).then((r) => handle<T>(r));
}
