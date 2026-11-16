// Administrador global: el usuario cuyo email es ADMIN_EMAIL. Tiene todos los permisos
// del administrador del gimnasio y ademas ve los logs de errores.
//
// Se define por variable de entorno y no por un rol en la base a proposito: asi nadie
// puede quitarselo desde la app. Por eso tampoco aparece en la pantalla Usuarios ni se
// puede modificar desde ahi (ver src/app/api/usuarios). Cambiarlo requiere redeploy.
//
// Solo servidor: ADMIN_EMAIL no llega al navegador. El front usa `session.user.adminGlobal`.

/** Email del administrador global, en minusculas, o `null` si ADMIN_EMAIL no esta definida. */
export function emailAdminGlobal(): string | null {
  return process.env.ADMIN_EMAIL?.trim().toLowerCase() || null;
}

export function esAdminGlobal(email: string | null | undefined): boolean {
  const global = emailAdminGlobal();
  return !!global && !!email && email.trim().toLowerCase() === global;
}
