// Todas las URLs de la app. Usar siempre estas constantes, nunca strings sueltos:
// si una ruta cambia, se cambia en un solo lugar.
export const Routes = {
  Home: "/",
  Login: "/login",

  Alumnos: "/alumnos",
  AlumnosNuevo: "/alumnos/nuevo",
  /** Ficha de solo lectura del alumno. */
  AlumnoVer: (id: number) => `/alumnos/${id}`,
  AlumnoEditar: (id: number) => `/alumnos/${id}/editar`,

  Planes: "/planes",
  PlanesNuevo: "/planes/nuevo",
  PlanEditar: (id: number) => `/planes/${id}/editar`,

  Ejercicios: "/ejercicios",
  EjerciciosNuevo: "/ejercicios/nuevo",
  EjercicioEditar: (id: number) => `/ejercicios/${id}/editar`,

  Pagos: "/pagos",
  /** Alta de pago; con `alumnoId` abre con el alumno ya elegido. */
  PagosNuevo: (alumnoId?: number) => (alumnoId ? `/pagos/nuevo?alumnoId=${alumnoId}` : "/pagos/nuevo"),
  PagoEditar: (id: number) => `/pagos/${id}/editar`,
  Vencimientos: "/vencimientos",

  /** Solo rol Administrador (ver ADMIN_PATHS en src/proxy.ts). */
  Usuarios: "/usuarios",
  UsuariosNuevo: "/usuarios/nuevo",
  UsuarioEditar: (id: string) => `/usuarios/${id}`,
} as const;
