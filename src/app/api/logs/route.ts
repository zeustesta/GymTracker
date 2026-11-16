import type { Prisma } from "@/generated/prisma/client";
import { requireAdminGlobal, withHandler } from "@/lib/authz";
import { registrarError } from "@/lib/errorLog";
import { errorLogToDto } from "@/lib/errorLogDto";
import { pagedResponse, parsePageParams } from "@/lib/pagination";
import { prisma } from "@/lib/prismaClient";
import { NextRequest, NextResponse } from "next/server";

/** Listado de errores, el mas nuevo primero. Solo el administrador global. */
export async function GET(req: NextRequest) {
  return withHandler(async (session) => {
    requireAdminGlobal(session);
    const sp = req.nextUrl.searchParams;

    const where: Prisma.ErrorLogWhereInput = {};
    const q = sp.get("q")?.trim();
    if (q) {
      where.OR = [
        { mensaje: { contains: q, mode: "insensitive" } },
        { ruta: { contains: q, mode: "insensitive" } },
      ];
    }
    const origen = sp.get("origen");
    if (origen === "API" || origen === "NAVEGADOR") where.origen = origen;
    const resuelto = sp.get("resuelto");
    if (resuelto === "true" || resuelto === "false") where.resuelto = resuelto === "true";

    const paging = parsePageParams(sp) ?? parsePageParams(new URLSearchParams({ page: "1" }))!;
    const [rows, total] = await Promise.all([
      prisma.errorLog.findMany({ where, orderBy: [{ fecha: "desc" }, { id: "desc" }], skip: paging.skip, take: paging.take }),
      prisma.errorLog.count({ where }),
    ]);
    return NextResponse.json(pagedResponse(rows.map(errorLogToDto), total, paging));
  });
}

// --- Reporte desde el navegador ---------------------------------------------------
// Lo usa cualquier usuario logueado (src/components/ReportarErrores.tsx). Tope por
// usuario para que un error en un bucle no llene la tabla. En memoria por instancia:
// alcanza para cortar una rafaga.

const MAX_POR_MINUTO = 20;
const reportesPorUsuario = new Map<string, { desde: number; cantidad: number }>();

function superaElTope(usuario: string): boolean {
  const ahora = Date.now();
  const actual = reportesPorUsuario.get(usuario);
  if (!actual || ahora - actual.desde > 60_000) {
    reportesPorUsuario.set(usuario, { desde: ahora, cantidad: 1 });
    return false;
  }
  actual.cantidad++;
  return actual.cantidad > MAX_POR_MINUTO;
}

export async function POST(req: NextRequest) {
  return withHandler(async (session) => {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const mensaje = typeof body?.mensaje === "string" ? body.mensaje.trim() : "";
    if (!mensaje) return NextResponse.json({ Errors: ["Falta el mensaje."] }, { status: 400 });

    if (!superaElTope(session.userId)) {
      await registrarError({
        origen: "NAVEGADOR",
        mensaje,
        stack: typeof body?.stack === "string" ? body.stack : null,
        ruta: typeof body?.ruta === "string" ? body.ruta : null,
        usuarioEmail: session.email,
        navegador: req.headers.get("user-agent"),
      });
    }
    // Pasado el tope tambien responde 204: al navegador no le sirve saberlo.
    return new NextResponse(null, { status: 204 });
  });
}
