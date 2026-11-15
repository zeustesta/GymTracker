-- El telefono del alumno pasa a ser obligatorio.
-- Los alumnos cargados sin telefono quedan con '' para no inventar un dato:
-- el formulario lo exige la proxima vez que se modifique el alumno.

UPDATE "alumnos" SET "telefono" = '' WHERE "telefono" IS NULL;

-- AlterTable
ALTER TABLE "alumnos" ALTER COLUMN "telefono" SET NOT NULL;
