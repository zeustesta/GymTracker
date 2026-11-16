-- Registro de errores inesperados (500 de la API y excepciones del navegador).
-- Solo lo consulta el administrador global (ADMIN_EMAIL).

-- CreateEnum
CREATE TYPE "origen_error" AS ENUM ('API', 'NAVEGADOR');

-- CreateTable
CREATE TABLE "error_logs" (
    "id" SERIAL NOT NULL,
    "fecha" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "origen" "origen_error" NOT NULL,
    "metodo" TEXT,
    "ruta" TEXT,
    "status" INTEGER,
    "mensaje" TEXT NOT NULL,
    "stack" TEXT,
    "usuario_email" TEXT,
    "navegador" TEXT,
    "resuelto" BOOLEAN NOT NULL DEFAULT false,
    "resuelto_en" TIMESTAMPTZ,

    CONSTRAINT "error_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "error_logs_resuelto_fecha_idx" ON "error_logs"("resuelto", "fecha");
