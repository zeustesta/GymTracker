/**
 * Las fechas sin hora (columnas `@db.Date`: pagos, periodos, vencimientos) viajan
 * entre API y pantalla como texto "YYYY-MM-DD", nunca como `Date`.
 *
 * Prisma las representa como un `Date` a las 00:00 UTC: si el navegador lo
 * convirtiera a la hora local, en Argentina (UTC-3) se mostraria el dia anterior.
 * Por eso estos helpers trabajan siempre en UTC o directamente sobre el texto.
 */

const FECHA_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

const FORMATO_ARS = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });

/** `Date` de una columna `@db.Date` -> "YYYY-MM-DD". */
export function fechaToIso(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

/** "YYYY-MM-DD" -> `Date` a las 00:00 UTC, o `null` si no es una fecha real (ej. 2026-02-30). */
export function parseFechaIso(valor: string): Date | null {
  const match = FECHA_ISO.exec(valor);
  if (!match) return null;

  const fecha = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return fechaToIso(fecha) === valor ? fecha : null;
}

/**
 * Hoy en Argentina, como `Date` de una columna `@db.Date`. El servidor puede
 * correr en UTC, donde a la noche ya es el dia siguiente.
 */
export function hoy(): Date {
  const iso = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());
  return new Date(`${iso}T00:00:00.000Z`);
}

/** "YYYY-MM-DD" -> "DD/MM/YYYY". */
export function formatFecha(iso: string): string {
  const [anio, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${anio}`;
}

const FORMATO_FECHA_HORA = new Intl.DateTimeFormat("es-AR", {
  timeZone: "America/Argentina/Buenos_Aires",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/** Momento con hora (ISO completo, ej. `createdOn`) -> "DD/MM/YYYY, HH:MM:SS" en hora argentina. */
export function formatFechaHora(iso: string): string {
  return FORMATO_FECHA_HORA.format(new Date(iso));
}

export function formatMonto(monto: number): string {
  return FORMATO_ARS.format(monto);
}

/** Iniciales para los avatares: "Lucía", "Martínez" -> "LM". */
export function iniciales(nombre: string, apellido?: string | null): string {
  return `${nombre.trim()[0] ?? ''}${apellido?.trim()[0] ?? ''}`.toUpperCase() || '?';
}
