-- Catalogo de ejercicios. Grupo muscular y equipamiento son texto validado contra
-- las listas de src/types/Ejercicio.ts. La carga inicial la hace prisma/seed.mjs.

-- CreateTable
CREATE TABLE "ejercicios" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "grupo_muscular" TEXT NOT NULL,
    "equipamiento" TEXT NOT NULL,
    "descripcion" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "created_on" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_on" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ejercicios_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ejercicios_nombre_key" ON "ejercicios"("nombre");

-- CreateIndex
CREATE INDEX "ejercicios_grupo_muscular_idx" ON "ejercicios"("grupo_muscular");
