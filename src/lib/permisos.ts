import type { RolUsuario } from "@/types/Usuario";

/**
 * Permisos por rol compartidos entre la API (`requireRol`) y el front (mostrar u
 * ocultar acciones). Se listan los roles explicitamente: si en el futuro se suma
 * otro perfil (ej. alumnos), no hereda estas acciones solo por tener sesion.
 */

/** Alta y modificacion de pagos. */
export const ROLES_GESTION_PAGOS: readonly RolUsuario[] = ["ADMINISTRADOR", "PROFESOR"];

export function puedeGestionarPagos(rol: RolUsuario | null | undefined): boolean {
  return !!rol && ROLES_GESTION_PAGOS.includes(rol);
}

/** Anulacion de pagos: no se puede deshacer, asi que queda solo para el Administrador. */
export const ROLES_ANULACION_PAGOS: readonly RolUsuario[] = ["ADMINISTRADOR"];

export function puedeAnularPagos(rol: RolUsuario | null | undefined): boolean {
  return !!rol && ROLES_ANULACION_PAGOS.includes(rol);
}
