// Todas las URLs de la app. Usar siempre estas constantes, nunca strings sueltos:
// si una ruta cambia, se cambia en un solo lugar.
//
// Las rutas `...Ver` son la ficha de solo lectura de cada entidad: las grillas solo
// llevan ahi, y es la ficha la que ofrece modificar, eliminar, anular, etc.
export const Routes = {
  Home: "/",
  Login: "/login",

  Alumnos: "/alumnos",
  AlumnosNuevo: "/alumnos/nuevo",
  AlumnoVer: (id: number) => `/alumnos/${id}`,
  AlumnoEditar: (id: number) => `/alumnos/${id}/editar`,

  Planes: "/planes",
  PlanesNuevo: "/planes/nuevo",
  PlanVer: (id: number) => `/planes/${id}`,
  PlanEditar: (id: number) => `/planes/${id}/editar`,

  Ejercicios: "/ejercicios",
  EjerciciosNuevo: "/ejercicios/nuevo",
  EjercicioVer: (id: number) => `/ejercicios/${id}`,
  EjercicioEditar: (id: number) => `/ejercicios/${id}/editar`,

  Rutinas: "/rutinas",
  RutinasNueva: "/rutinas/nueva",
  RutinaVer: (id: number) => `/rutinas/${id}`,
  RutinaEditar: (id: number) => `/rutinas/${id}/editar`,

  Pagos: "/pagos",
  /** Alta de pago; con `alumnoId` abre con el alumno ya elegido. */
  PagosNuevo: (alumnoId?: number) => (alumnoId ? `/pagos/nuevo?alumnoId=${alumnoId}` : "/pagos/nuevo"),
  PagoVer: (id: number) => `/pagos/${id}`,
  PagoEditar: (id: number) => `/pagos/${id}/editar`,
  Vencimientos: "/vencimientos",

  /** Solo rol Administrador (ver ADMIN_PATHS en src/proxy.ts). */
  Usuarios: "/usuarios",
  UsuariosNuevo: "/usuarios/nuevo",
  UsuarioVer: (id: string) => `/usuarios/${id}`,
  UsuarioEditar: (id: string) => `/usuarios/${id}/editar`,

  /** Solo el administrador global (ver ADMIN_GLOBAL_PATHS en src/proxy.ts). */
  Logs: "/logs",
  LogVer: (id: number) => `/logs/${id}`,
} as const;
