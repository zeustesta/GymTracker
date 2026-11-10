-- Anulacion logica de pagos: el pago no se borra, se marca como anulado con fecha,
-- usuario y motivo. Tambien se registra la ultima modificacion (updated_on).

-- AlterTable
ALTER TABLE "pagos" ADD COLUMN     "updated_on" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "anulado" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "anulado_en" TIMESTAMPTZ,
ADD COLUMN     "anulado_por_id" UUID,
ADD COLUMN     "motivo_anulacion" TEXT;

-- AddForeignKey
ALTER TABLE "pagos" ADD CONSTRAINT "pagos_anulado_por_id_fkey" FOREIGN KEY ("anulado_por_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
