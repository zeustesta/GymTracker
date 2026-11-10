import { alumnoRowInclude } from "@/lib/alumno";
import { withHandler } from "@/lib/authz";
import { fechaToIso, hoy } from "@/lib/formato";
import { prisma } from "@/lib/prismaClient";
import { diasEntre, estadoVencimiento, ORDEN_ESTADO } from "@/lib/vencimiento";
import type { VencimientoRowDTO } from "@/types/Vencimiento";
import { NextResponse } from "next/server";

/**
 * Vencimiento de la cuota de cada alumno activo, segun su ultimo pago.
 * Sin paginar: son los alumnos activos de un gimnasio, y la pantalla filtra y
 * cuenta por estado del lado del cliente.
 */
export async function GET() {
  return withHandler(async () => {
    const fechaHoy = hoy();

    const alumnos = await prisma.alumno.findMany({
      where: { activo: true },
      include: {
        ...alumnoRowInclude,
        // Los anulados no cuentan: al anular, el alumno vuelve al estado de su pago anterior.
        pagos: {
          where: { anulado: false },
          orderBy: [{ periodoHasta: 'desc' }, { id: 'desc' }],
          take: 1,
          select: { fechaPago: true, periodoHasta: true },
        },
      },
    });

    const items: VencimientoRowDTO[] = alumnos.map((alumno) => {
      const ultimo = alumno.pagos[0];
      const dias = ultimo ? diasEntre(fechaHoy, ultimo.periodoHasta) : null;

      return {
        alumnoId: alumno.id,
        nombre: alumno.nombre,
        apellido: alumno.apellido,
        nroDocumento: alumno.nroDocumento,
        telefono: alumno.telefono,
        planNombre: alumno.planes[0]?.plan.nombre ?? null,
        ultimoPago: ultimo ? fechaToIso(ultimo.fechaPago) : null,
        vence: ultimo ? fechaToIso(ultimo.periodoHasta) : null,
        dias,
        estado: estadoVencimiento(dias),
      };
    });

    items.sort((a, b) =>
      ORDEN_ESTADO[a.estado] - ORDEN_ESTADO[b.estado]
      || (a.dias ?? 0) - (b.dias ?? 0)
      || a.apellido.toLowerCase().localeCompare(b.apellido.toLowerCase(), 'es')
      || a.nombre.toLowerCase().localeCompare(b.nombre.toLowerCase(), 'es')
    );

    return NextResponse.json(items);
  });
}
