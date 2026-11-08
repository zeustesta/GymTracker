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

/** "YYYY-MM-DD" -> "DD/MM/YYYY". */
export function formatFecha(iso: string): string {
  const [anio, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${anio}`;
}

export function formatMonto(monto: number): string {
  return FORMATO_ARS.format(monto);
}
