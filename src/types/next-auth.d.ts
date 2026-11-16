import type { DefaultSession } from "next-auth";
import type { RolUsuario } from "@/types/Usuario";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      rol: RolUsuario;
      isAdmin: boolean;
      /** Administrador global (ADMIN_EMAIL): ademas ve los logs de errores. */
      adminGlobal: boolean;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    rol?: RolUsuario;
    adminGlobal?: boolean;
  }
}
