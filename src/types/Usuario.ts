/** Igual al enum `RolUsuario` de prisma/schema.prisma (sin importar el cliente de Prisma en el front). */
export type RolUsuario = "ADMINISTRADOR" | "PROFESOR";

export const ROLES_USUARIO: { value: RolUsuario; label: string }[] = [
  { value: "ADMINISTRADOR", label: "Administrador" },
  { value: "PROFESOR", label: "Profesor" },
];

export interface UsuarioRowDTO {
  id: string;
  email: string;
  nombre: string | null;
  rol: RolUsuario;
  activo: boolean;
  /** Ya entro alguna vez con Google (tiene la cuenta vinculada). */
  googleVinculado: boolean;
}

export interface UsuarioRequestDTO {
  /** Solo en el alta: en la modificacion el email no cambia (es el que vincula la cuenta de Google). */
  email?: string;
  nombre: string | null;
  rol: RolUsuario;
  activo: boolean;
}
